// src/components/admin/AnalyticsOptOut.tsx
"use client";

import {useEffect} from "react";
import {ANALYTICS_OPTOUT_KEY} from "@/lib/analytics/shared";

/**
 * Anyone who opens /admin is the site owner: exclude this browser from the
 * audience stats, unless they explicitly chose to be counted ("0").
 */
export default function AnalyticsOptOut() {
  useEffect(() => {
    try {
      if (window.localStorage.getItem(ANALYTICS_OPTOUT_KEY) === null) {
        window.localStorage.setItem(ANALYTICS_OPTOUT_KEY, "1");
      }
    } catch {
      // Storage unavailable (private mode): nothing to do.
    }
  }, []);
  return null;
}
