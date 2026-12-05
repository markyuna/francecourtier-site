// src/components/analytics/AnalyticsTracker.tsx
"use client";

// Cookieless audience measurement for the public site: page views, engaged
// time, scroll depth, key clicks and Core Web Vitals. Mounted once in the
// (site) layout, so /admin is never tracked.
import {useEffect, useRef} from "react";
import {usePathname} from "next/navigation";
import {useReportWebVitals} from "next/web-vitals";
import {analyticsDisabled, sendAnalytics, track} from "@/lib/analytics/client";

type PageState = {
  id: string;
  visibleSince: number | null;
  engagedMs: number;
  maxScroll: number;
  lastSentMs: number;
};

function newId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  // RFC4122-ish fallback for very old browsers.
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    return (c === "x" ? r : (r & 0x3) | 0x8).toString(16);
  });
}

function scrollPercent(): number {
  const doc = document.documentElement;
  const max = doc.scrollHeight - window.innerHeight;
  if (max <= 0) return 100;
  return Math.min(100, Math.round(((window.scrollY + window.innerHeight) / doc.scrollHeight) * 100));
}

// Stable reference so web vitals are not reported twice (see Next docs).
const reportWebVital = (metric: {name: string; value: number; rating?: string}) => {
  if (!["LCP", "INP", "CLS", "FCP", "TTFB"].includes(metric.name)) return;
  track("web_vital", {
    metric: metric.name,
    value: Math.round(metric.value * (metric.name === "CLS" ? 1000 : 1)) / (metric.name === "CLS" ? 1000 : 1),
    rating: metric.rating ?? null,
  });
};

export default function AnalyticsTracker() {
  const pathname = usePathname();
  const page = useRef<PageState | null>(null);
  const firstView = useRef(true);

  useReportWebVitals(reportWebVital);

  // One page view per route; flush engagement of the previous one.
  useEffect(() => {
    if (analyticsDisabled()) return;

    const state: PageState = {
      id: newId(),
      visibleSince: document.visibilityState === "visible" ? performance.now() : null,
      engagedMs: 0,
      maxScroll: scrollPercent(),
      lastSentMs: -1,
    };
    page.current = state;

    const params = new URLSearchParams(window.location.search);
    const isFirst = firstView.current;
    firstView.current = false;

    sendAnalytics({
      kind: "pageview",
      pageview_id: state.id,
      path: pathname,
      // Referrer and campaign only mean something on the landing page.
      referrer: isFirst ? document.referrer || undefined : undefined,
      utm_source: isFirst ? params.get("utm_source") ?? undefined : undefined,
      utm_medium: isFirst ? params.get("utm_medium") ?? undefined : undefined,
      utm_campaign: isFirst ? params.get("utm_campaign") ?? undefined : undefined,
      gclid: isFirst && (params.has("gclid") || params.has("gbraid") || params.has("wbraid")),
      screen_width: window.screen?.width,
      language: navigator.language,
    });

    const flush = () => {
      const now = performance.now();
      const engaged = state.engagedMs + (state.visibleSince !== null ? now - state.visibleSince : 0);
      const rounded = Math.round(engaged);
      if (rounded === state.lastSentMs) return;
      state.lastSentMs = rounded;
      sendAnalytics({
        kind: "engagement",
        pageview_id: state.id,
        duration_ms: rounded,
        scroll_depth: state.maxScroll,
      });
    };

    const onVisibility = () => {
      if (document.visibilityState === "hidden") {
        if (state.visibleSince !== null) {
          state.engagedMs += performance.now() - state.visibleSince;
          state.visibleSince = null;
        }
        flush();
      } else {
        state.visibleSince = performance.now();
      }
    };

    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        state.maxScroll = Math.max(state.maxScroll, scrollPercent());
        ticking = false;
      });
    };

    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", flush);
    window.addEventListener("scroll", onScroll, {passive: true});

    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", flush);
      window.removeEventListener("scroll", onScroll);
      flush();
    };
  }, [pathname]);

  // Key clicks, via one delegated listener.
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const target = event.target as Element | null;
      const link = target?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!link) return;

      const href = link.getAttribute("href") ?? "";
      const label = (link.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 60) || null;

      if (href.startsWith("tel:")) {
        track("click_phone", {label});
      } else if (href.startsWith("mailto:")) {
        track("click_email", {label});
      } else if (link.host === window.location.host && link.pathname === "/devis" && window.location.pathname !== "/devis") {
        track("cta_devis", {label});
      } else if (link.host && link.host !== window.location.host && /^https?:/.test(link.protocol)) {
        track("outbound", {host: link.hostname, label});
      }
    };

    document.addEventListener("click", onClick, {capture: true});
    return () => document.removeEventListener("click", onClick, {capture: true});
  }, []);

  return null;
}
