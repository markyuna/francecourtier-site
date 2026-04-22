import { NextResponse } from "next/server";

type GoogleReview = {
  authorAttribution?: {
    displayName?: string;
    photoUri?: string;
    uri?: string;
  };
  rating?: number;
  text?: {
    text?: string;
  };
  relativePublishTimeDescription?: string;
  publishTime?: string;
};

type GooglePlacesResponse = {
  displayName?: {
    text?: string;
  };
  rating?: number;
  userRatingCount?: number;
  googleMapsUri?: string;
  reviews?: GoogleReview[];
};

type PublicGoogleReview = {
  author: string;
  authorPhoto: string | null;
  authorUri: string | null;
  rating: number;
  text: string;
  relativePublishTimeDescription: string;
  publishTime: string | null;
};

type GoogleReviewsApiResponse = {
  ok: boolean;
  name: string;
  rating: number | null;
  userRatingCount: number;
  googleMapsUri: string | null;
  reviews: PublicGoogleReview[];
};

function safeJsonParse<T>(value: string): T | null {
  try {
    return JSON.parse(value) as T;
  } catch {
    return null;
  }
}

function normalizeReview(review: GoogleReview): PublicGoogleReview {
  return {
    author: review.authorAttribution?.displayName ?? "Client",
    authorPhoto: review.authorAttribution?.photoUri ?? null,
    authorUri: review.authorAttribution?.uri ?? null,
    rating: typeof review.rating === "number" ? review.rating : 0,
    text: review.text?.text ?? "",
    relativePublishTimeDescription:
      review.relativePublishTimeDescription ?? "",
    publishTime: review.publishTime ?? null,
  };
}

export async function GET() {
  const apiKey = process.env.GOOGLE_MAPS_API_KEY;
  const placeId = process.env.GOOGLE_PLACE_ID;

  if (!apiKey || !placeId) {
    return NextResponse.json(
      {
        ok: false,
        error: "Missing GOOGLE_MAPS_API_KEY or GOOGLE_PLACE_ID",
      },
      { status: 500 }
    );
  }

  try {
    const fieldMask = [
      "displayName",
      "rating",
      "userRatingCount",
      "reviews",
      "googleMapsUri",
    ].join(",");

    const response = await fetch(
      `https://places.googleapis.com/v1/places/${placeId}`,
      {
        method: "GET",
        headers: {
          "X-Goog-Api-Key": apiKey,
          "X-Goog-FieldMask": fieldMask,
        },
        cache: "no-store",
      }
    );

    const rawText = await response.text();

    if (!response.ok) {
      console.error("Google Places API error:", {
        status: response.status,
        statusText: response.statusText,
      });

      return NextResponse.json(
        {
          ok: false,
          error: "Failed to fetch Google reviews",
          status: response.status,
          statusText: response.statusText,
        },
        { status: response.status }
      );
    }

    const data = safeJsonParse<GooglePlacesResponse>(rawText) ?? {};

    const payload: GoogleReviewsApiResponse = {
      ok: true,
      name: data.displayName?.text ?? "France Courtier",
      rating: typeof data.rating === "number" ? data.rating : null,
      userRatingCount:
        typeof data.userRatingCount === "number" ? data.userRatingCount : 0,
      googleMapsUri: data.googleMapsUri ?? null,
      reviews: (data.reviews ?? []).map(normalizeReview),
    };

    return NextResponse.json(payload, {
      status: 200,
      headers: {
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("Unexpected server error in /api/google-reviews:", error);

    return NextResponse.json(
      {
        ok: false,
        error: "Unexpected server error",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}