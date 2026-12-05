// src/app/admin/layout.tsx
import type {ReactNode} from "react";
import AnalyticsOptOut from "@/components/admin/AnalyticsOptOut";

export default function AdminLayout({children}: {children: ReactNode}) {
  return (
    <>
      <AnalyticsOptOut />
      {children}
    </>
  );
}
