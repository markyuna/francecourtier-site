// src/app/api/analytics/collect/route.ts
// Receives beacons from the site's tracker (src/components/analytics/AnalyticsTracker.tsx)
// and stores them through the analytics_track() SQL function.
import {NextRequest} from "next/server";
import {getSupabaseAdmin} from "@/lib/supabase";
import {ANALYTICS_EVENTS, type AnalyticsProps} from "@/lib/analytics/shared";
import {
  classifyChannel,
  clientIp,
  geoFromHeaders,
  isBot,
  parseUserAgent,
  referrerHost,
  visitorHash,
} from "@/lib/analytics/server";

export const dynamic = "force-dynamic";

const MAX_BODY_BYTES = 4096;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const noContent = () => new Response(null, {status: 204});

function str(value: unknown, max: number): string | undefined {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  return trimmed ? trimmed.slice(0, max) : undefined;
}

function cleanPath(value: unknown): string | undefined {
  const raw = str(value, 512);
  if (!raw || !raw.startsWith("/")) return undefined;
  // Keep the pathname only: no query string or hash (may carry personal data).
  return raw.split(/[?#]/)[0]!.slice(0, 512) || "/";
}

function cleanProps(value: unknown): AnalyticsProps | undefined {
  if (!value || typeof value !== "object" || Array.isArray(value)) return undefined;
  const out: AnalyticsProps = {};
  for (const [key, val] of Object.entries(value).slice(0, 8)) {
    if (!/^[a-z][a-z0-9_]{0,31}$/.test(key)) continue;
    if (typeof val === "string") out[key] = val.slice(0, 120);
    else if (typeof val === "number" && Number.isFinite(val)) out[key] = val;
    else if (typeof val === "boolean" || val === null) out[key] = val;
  }
  return out;
}

export async function POST(request: NextRequest) {
  const userAgent = request.headers.get("user-agent") ?? "";
  if (isBot(userAgent)) return noContent();

  const text = await request.text();
  if (!text || text.length > MAX_BODY_BYTES) return noContent();

  let body: Record<string, unknown>;
  try {
    body = JSON.parse(text);
  } catch {
    return noContent();
  }

  let payload: Record<string, unknown> | null = null;

  if (body.kind === "pageview") {
    const path = cleanPath(body.path);
    const pageviewId = str(body.pageview_id, 36);
    if (!path || !pageviewId || !UUID.test(pageviewId)) return noContent();

    const host = referrerHost(str(body.referrer, 1024), request.headers.get("host"));
    const utmSource = str(body.utm_source, 120);
    const utmMedium = str(body.utm_medium, 120);
    const utmCampaign = str(body.utm_campaign, 120);
    const screenWidth = Number(body.screen_width);

    payload = {
      kind: "pageview",
      visitor_hash: visitorHash(clientIp(request.headers), userAgent),
      path,
      pageview_id: pageviewId,
      referrer_host: host,
      utm_source: utmSource,
      utm_medium: utmMedium,
      utm_campaign: utmCampaign,
      channel: classifyChannel({
        referrerHost: host,
        utmSource,
        utmMedium,
        gclid: body.gclid === true,
      }),
      screen_width:
        Number.isInteger(screenWidth) && screenWidth > 0 && screenWidth <= 20000
          ? screenWidth
          : null,
      language: str(body.language, 16),
      ...geoFromHeaders(request.headers),
      ...parseUserAgent(userAgent),
    };
  } else if (body.kind === "engagement") {
    const pageviewId = str(body.pageview_id, 36);
    const duration = Math.round(Number(body.duration_ms));
    const scroll = Math.round(Number(body.scroll_depth));
    if (!pageviewId || !UUID.test(pageviewId) || !Number.isFinite(duration)) return noContent();

    payload = {
      kind: "engagement",
      pageview_id: pageviewId,
      duration_ms: Math.min(Math.max(duration, 0), 1_800_000),
      scroll_depth: Number.isFinite(scroll) ? Math.min(Math.max(scroll, 0), 100) : 0,
    };
  } else if (body.kind === "event") {
    const path = cleanPath(body.path);
    const name = body.name;
    if (!path || typeof name !== "string") return noContent();
    if (!(ANALYTICS_EVENTS as readonly string[]).includes(name)) return noContent();

    payload = {
      kind: "event",
      visitor_hash: visitorHash(clientIp(request.headers), userAgent),
      name,
      path,
      props: cleanProps(body.props) ?? null,
    };
  }

  if (!payload) return noContent();

  try {
    const {error} = await getSupabaseAdmin().rpc("analytics_track", {p: payload});
    if (error) console.error("[analytics] track failed:", error.message);
  } catch (error) {
    // Analytics must never break the site.
    console.error("[analytics] track failed:", error);
  }

  return noContent();
}
