// src/lib/analytics/client.ts
// Browser-side helpers. Safe to import from any client component.
import {
  ANALYTICS_ENDPOINT,
  ANALYTICS_OPTOUT_KEY,
  type AnalyticsEventName,
  type AnalyticsProps,
  type CollectPayload,
} from "./shared";

export function analyticsDisabled(): boolean {
  if (typeof window === "undefined") return true;
  if (navigator.webdriver) return true;
  try {
    return window.localStorage.getItem(ANALYTICS_OPTOUT_KEY) === "1";
  } catch {
    return false;
  }
}

/** Fire-and-forget; survives page unloads (sendBeacon, keepalive fallback). */
export function sendAnalytics(payload: CollectPayload): void {
  if (analyticsDisabled()) return;
  const body = JSON.stringify(payload);

  try {
    // text/plain keeps it a "simple" request (no CORS preflight).
    if (navigator.sendBeacon?.(ANALYTICS_ENDPOINT, new Blob([body], {type: "text/plain"}))) {
      return;
    }
  } catch {
    // fall through to fetch
  }

  void fetch(ANALYTICS_ENDPOINT, {
    method: "POST",
    body,
    keepalive: true,
    headers: {"content-type": "text/plain"},
  }).catch(() => {});
}

/** Record a custom event on the current page. */
export function track(name: AnalyticsEventName, props?: AnalyticsProps): void {
  if (typeof window === "undefined") return;
  sendAnalytics({kind: "event", name, path: window.location.pathname, props});
}
