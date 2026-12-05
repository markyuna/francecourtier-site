// src/lib/analytics/server.ts
// Server-side helpers for the cookieless analytics collector.
import "server-only";
import {createHmac} from "node:crypto";

const BOT_PATTERN =
  /bot|crawl|spider|slurp|headless|lighthouse|pagespeed|preview|facebookexternalhit|embedly|quora|whatsapp|telegram|discord|skype|curl|wget|python|axios|node-fetch|go-http|java\/|httpclient|monitor|uptime|pingdom|vercel/i;

export function isBot(userAgent: string): boolean {
  return !userAgent || userAgent.length < 20 || BOT_PATTERN.test(userAgent);
}

/**
 * Daily-rotating, non-reversible visitor id: HMAC(secret, day | ip | ua).
 * Nothing is stored on the device and the id changes every day, so a
 * visitor cannot be followed across days (CNIL audience-measurement
 * exemption). The secret keeps the IP from being brute-forced back.
 */
export function visitorHash(ip: string, userAgent: string, now = new Date()): string {
  const secret =
    process.env.ANALYTICS_SALT || process.env.SUPABASE_SECRET_KEY || "francecourtier-dev";
  const day = new Intl.DateTimeFormat("en-CA", {timeZone: "Europe/Paris"}).format(now);
  return createHmac("sha256", secret)
    .update(`${day}|${ip}|${userAgent}`)
    .digest("hex")
    .slice(0, 32);
}

export function clientIp(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]!.trim();
  return headers.get("x-real-ip") ?? "0.0.0.0";
}

/** Geo from Vercel's edge headers (absent locally). */
export function geoFromHeaders(headers: Headers) {
  const decode = (value: string | null) => {
    if (!value) return null;
    try {
      return decodeURIComponent(value);
    } catch {
      return value;
    }
  };

  return {
    country: decode(headers.get("x-vercel-ip-country"))?.slice(0, 2).toUpperCase() ?? null,
    region: decode(headers.get("x-vercel-ip-country-region"))?.slice(0, 64) ?? null,
    city: decode(headers.get("x-vercel-ip-city"))?.slice(0, 120) ?? null,
  };
}

export function parseUserAgent(ua: string) {
  const device: "desktop" | "mobile" | "tablet" =
    /iPad|Tablet|PlayBook|Silk|(Android(?!.*Mobile))/i.test(ua)
      ? "tablet"
      : /Mobi|iPhone|iPod|Android.*Mobile|Windows Phone/i.test(ua)
        ? "mobile"
        : "desktop";

  const browser = /Edg\//.test(ua)
    ? "Edge"
    : /OPR\/|Opera/.test(ua)
      ? "Opera"
      : /SamsungBrowser/.test(ua)
        ? "Samsung Internet"
        : /Firefox\/|FxiOS/.test(ua)
          ? "Firefox"
          : /Chrome\/|CriOS/.test(ua)
            ? "Chrome"
            : /Safari\//.test(ua)
              ? "Safari"
              : "Autre";

  const os = /Windows/.test(ua)
    ? "Windows"
    : /iPhone|iPad|iPod/.test(ua)
      ? "iOS"
      : /Android/.test(ua)
        ? "Android"
        : /CrOS/.test(ua)
          ? "ChromeOS"
          : /Mac OS X|Macintosh/.test(ua)
            ? "macOS"
            : /Linux/.test(ua)
              ? "Linux"
              : "Autre";

  return {device, browser, os};
}

const SEARCH_ENGINES =
  /(^|\.)(google|bing|yahoo|duckduckgo|qwant|ecosia|yandex|baidu|startpage|brave|lilo)\./i;
const SOCIAL_NETWORKS =
  /(^|\.)(facebook|fb|instagram|linkedin|lnkd|twitter|t\.co|x\.com|youtube|youtu\.be|tiktok|pinterest|snapchat|reddit|whatsapp|threads)\b/i;
const EMAIL_HOSTS = /(^|\.)(mail\.|outlook|gmail|yahoo\.mail|webmail|orange\.fr|laposte|free\.fr|sfr\.fr)/i;

export type Channel = "direct" | "organic" | "paid" | "social" | "email" | "referral";

/** Acquisition channel, following the usual GA-style rules. */
export function classifyChannel(input: {
  referrerHost: string | null;
  utmSource?: string | null;
  utmMedium?: string | null;
  gclid?: boolean;
}): Channel {
  const medium = (input.utmMedium ?? "").toLowerCase();
  const source = (input.utmSource ?? "").toLowerCase();
  const host = input.referrerHost ?? "";

  if (input.gclid || /^(cpc|ppc|paid|paidsearch|display|cpm|banner|ads?)$/.test(medium)) return "paid";
  if (medium === "email" || medium === "newsletter" || source === "newsletter") return "email";
  if (/social/.test(medium) || SOCIAL_NETWORKS.test(source) || SOCIAL_NETWORKS.test(host)) return "social";
  if (medium === "organic" || SEARCH_ENGINES.test(host)) return "organic";
  if (EMAIL_HOSTS.test(host)) return "email";
  if (host || medium === "referral") return "referral";
  return "direct";
}

/** Referrer hostname, or null when missing / internal. */
export function referrerHost(referrer: string | undefined, siteHost: string | null): string | null {
  if (!referrer) return null;
  try {
    const host = new URL(referrer).hostname.toLowerCase();
    if (!host) return null;
    const bare = (h: string) => h.replace(/^www\./, "");
    if (siteHost && bare(host) === bare(siteHost.split(":")[0]!.toLowerCase())) return null;
    return host.slice(0, 255);
  } catch {
    return null;
  }
}
