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

export async function GET() {
  const apiKey = process.env.GOOGLE_MAPS_API_KEY;
  const placeId = process.env.GOOGLE_PLACE_ID;

  if (!apiKey || !placeId) {
    return NextResponse.json(
      {
        error: "Missing GOOGLE_MAPS_API_KEY or GOOGLE_PLACE_ID",
        hasApiKey: Boolean(apiKey),
        hasPlaceId: Boolean(placeId),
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
        rawText,
      });

      return NextResponse.json(
        {
          error: "Failed to fetch Google reviews",
          status: response.status,
          statusText: response.statusText,
          details: rawText,
        },
        { status: response.status }
      );
    }

    const data: GooglePlacesResponse = rawText
      ? (JSON.parse(rawText) as GooglePlacesResponse)
      : {};

    return NextResponse.json({
      name: data.displayName?.text ?? "France Courtier",
      rating: data.rating ?? null,
      userRatingCount: data.userRatingCount ?? 0,
      googleMapsUri: data.googleMapsUri ?? null,
      reviews: (data.reviews ?? []).map((review: GoogleReview) => ({
        author: review.authorAttribution?.displayName ?? "Client",
        authorPhoto: review.authorAttribution?.photoUri ?? null,
        authorUri: review.authorAttribution?.uri ?? null,
        rating: review.rating ?? 0,
        text: review.text?.text ?? "",
        relativePublishTimeDescription:
          review.relativePublishTimeDescription ?? "",
        publishTime: review.publishTime ?? null,
      })),
    });
  } catch (error) {
    console.error("Unexpected server error in /api/google-reviews:", error);

    return NextResponse.json(
      {
        error: "Unexpected server error",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}