import { NextResponse } from "next/server";

import { getGoogleReviews } from "@/lib/google-reviews";

export async function GET() {
  const data = await getGoogleReviews();

  if (!data) {
    return NextResponse.json(
      { ok: false, error: "Google reviews unavailable" },
      { status: 502 }
    );
  }

  return NextResponse.json(
    { ok: true, ...data },
    {
      status: 200,
      headers: {
        "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
      },
    }
  );
}
