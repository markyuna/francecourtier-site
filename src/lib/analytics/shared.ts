// src/lib/analytics/shared.ts
// Contract between the browser tracker and POST /api/analytics/collect.

/** Custom events the collector accepts. Anything else is dropped. */
export const ANALYTICS_EVENTS = [
  "devis_step",
  "devis_submit",
  "devis_error",
  "contact_submit",
  "simulateur_start",
  "simulateur_result",
  "simulateur_cta",
  "simulateur_lead",
  "partenaire_submit",
  "click_phone",
  "click_email",
  "cta_devis",
  "outbound",
  "web_vital",
] as const;

export type AnalyticsEventName = (typeof ANALYTICS_EVENTS)[number];

export type AnalyticsProps = Record<string, string | number | boolean | null>;

export type CollectPayload =
  | {
      kind: "pageview";
      pageview_id: string;
      path: string;
      referrer?: string;
      utm_source?: string;
      utm_medium?: string;
      utm_campaign?: string;
      gclid?: boolean;
      screen_width?: number;
      language?: string;
    }
  | {
      kind: "engagement";
      pageview_id: string;
      duration_ms: number;
      scroll_depth: number;
    }
  | {
      kind: "event";
      name: AnalyticsEventName;
      path: string;
      props?: AnalyticsProps;
    };

export const ANALYTICS_ENDPOINT = "/api/analytics/collect";

/** Set on the admin's own browser so their visits are not counted. */
export const ANALYTICS_OPTOUT_KEY = "fc_analytics_optout";
