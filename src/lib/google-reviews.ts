import {
  STATIC_MAPS_URL,
  STATIC_RATING,
  STATIC_REVIEWS,
  STATIC_REVIEW_COUNT,
} from "@/data/google-reviews-static";

// Récupération des avis Google de France Courtier.
//
// Source principale : Google Business Profile API (tous les avis, paginés).
// Repli : Places API (New), limitée à 5 avis, si les identifiants OAuth
// du Business Profile ne sont pas configurés.

export type PublicGoogleReview = {
  author: string;
  authorPhoto: string | null;
  authorUri: string | null;
  rating: number;
  text: string;
  relativePublishTimeDescription: string;
  publishTime: string | null;
  reply: string | null;
};

export type GoogleReviewsData = {
  name: string;
  rating: number | null;
  userRatingCount: number;
  googleMapsUri: string | null;
  reviews: PublicGoogleReview[];
  source: "business-profile" | "places" | "static";
};

const REVALIDATE_SECONDS = 60 * 60; // 1 h
const MAX_PAGES = 40; // 40 × 50 = 2000 avis max (garde-fou)

const STAR_RATINGS: Record<string, number> = {
  ONE: 1,
  TWO: 2,
  THREE: 3,
  FOUR: 4,
  FIVE: 5,
};

/** Retire la mention « (Translated by Google) » / « (Original) » ajoutée par Google. */
function cleanComment(comment: string | undefined): string {
  if (!comment) return "";
  const original = comment.match(/\(Original\)\s*([\s\S]*)$/);
  if (original) return original[1].trim();
  return comment.replace(/^\(Translated by Google\)\s*/, "").trim();
}

function relativeFrench(iso: string | null): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const days = Math.floor((Date.now() - date.getTime()) / 86_400_000);
  const rtf = new Intl.RelativeTimeFormat("fr", { numeric: "auto" });
  if (days < 1) return rtf.format(0, "day");
  if (days < 30) return rtf.format(-days, "day");
  if (days < 365) return rtf.format(-Math.floor(days / 30), "month");
  return rtf.format(-Math.floor(days / 365), "year");
}

async function getAccessToken(): Promise<string | null> {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  const refreshToken = process.env.GOOGLE_REFRESH_TOKEN;
  if (!clientId || !clientSecret || !refreshToken) return null;

  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      refresh_token: refreshToken,
      grant_type: "refresh_token",
    }),
    cache: "no-store",
  });

  if (!response.ok) {
    console.error("Google OAuth token error:", response.status);
    return null;
  }

  const json = (await response.json()) as { access_token?: string };
  return json.access_token ?? null;
}

type BusinessReview = {
  reviewer?: { displayName?: string; profilePhotoUrl?: string };
  starRating?: string;
  comment?: string;
  createTime?: string;
  reviewReply?: { comment?: string };
};

type BusinessReviewsPage = {
  reviews?: BusinessReview[];
  averageRating?: number;
  totalReviewCount?: number;
  nextPageToken?: string;
};

async function fetchFromBusinessProfile(): Promise<GoogleReviewsData | null> {
  const accountId = process.env.GOOGLE_BUSINESS_ACCOUNT_ID;
  const locationId = process.env.GOOGLE_BUSINESS_LOCATION_ID;
  if (!accountId || !locationId) return null;

  const accessToken = await getAccessToken();
  if (!accessToken) return null;

  const base = `https://mybusiness.googleapis.com/v4/accounts/${accountId}/locations/${locationId}/reviews`;
  const all: BusinessReview[] = [];
  let averageRating: number | null = null;
  let totalReviewCount = 0;
  let pageToken: string | undefined;

  for (let page = 0; page < MAX_PAGES; page += 1) {
    const url = new URL(base);
    url.searchParams.set("pageSize", "50");
    url.searchParams.set("orderBy", "updateTime desc");
    if (pageToken) url.searchParams.set("pageToken", pageToken);

    const response = await fetch(url, {
      headers: { Authorization: `Bearer ${accessToken}` },
      next: { revalidate: REVALIDATE_SECONDS },
    });

    if (!response.ok) {
      console.error("Business Profile reviews error:", response.status);
      // Si la première page échoue, on laisse le repli Places prendre le relais.
      if (page === 0) return null;
      break;
    }

    const json = (await response.json()) as BusinessReviewsPage;
    all.push(...(json.reviews ?? []));
    if (typeof json.averageRating === "number") averageRating = json.averageRating;
    if (typeof json.totalReviewCount === "number") {
      totalReviewCount = json.totalReviewCount;
    }

    pageToken = json.nextPageToken;
    if (!pageToken) break;
  }

  const reviews: PublicGoogleReview[] = all.map((review) => {
    const publishTime = review.createTime ?? null;
    return {
      author: review.reviewer?.displayName ?? "Client",
      authorPhoto: review.reviewer?.profilePhotoUrl ?? null,
      authorUri: null,
      rating: STAR_RATINGS[review.starRating ?? ""] ?? 0,
      text: cleanComment(review.comment),
      relativePublishTimeDescription: relativeFrench(publishTime),
      publishTime,
      reply: cleanComment(review.reviewReply?.comment) || null,
    };
  });

  return {
    name: "France Courtier",
    rating: averageRating,
    userRatingCount: totalReviewCount || reviews.length,
    googleMapsUri: process.env.GOOGLE_MAPS_REVIEWS_URL ?? null,
    reviews,
    source: "business-profile",
  };
}

type PlacesResponse = {
  displayName?: { text?: string };
  rating?: number;
  userRatingCount?: number;
  googleMapsUri?: string;
  reviews?: {
    authorAttribution?: { displayName?: string; photoUri?: string; uri?: string };
    rating?: number;
    text?: { text?: string };
    relativePublishTimeDescription?: string;
    publishTime?: string;
  }[];
};

async function fetchFromPlaces(): Promise<GoogleReviewsData | null> {
  const apiKey = process.env.GOOGLE_MAPS_API_KEY;
  const placeId = process.env.GOOGLE_PLACE_ID;
  if (!apiKey || !placeId) return null;

  const response = await fetch(
    `https://places.googleapis.com/v1/places/${placeId}`,
    {
      headers: {
        "X-Goog-Api-Key": apiKey,
        "X-Goog-FieldMask":
          "displayName,rating,userRatingCount,reviews,googleMapsUri",
      },
      next: { revalidate: REVALIDATE_SECONDS },
    }
  );

  if (!response.ok) {
    // Le corps de l'erreur Google indique la cause exacte (API désactivée,
    // facturation, restriction de clé…). Il ne contient aucun secret.
    const body = (await response.json().catch(() => null)) as {
      error?: { message?: string; status?: string };
    } | null;
    console.error("Google Places API error:", {
      status: response.status,
      googleStatus: body?.error?.status,
      message: body?.error?.message,
    });
    return null;
  }

  const data = (await response.json()) as PlacesResponse;

  return {
    name: data.displayName?.text ?? "France Courtier",
    rating: typeof data.rating === "number" ? data.rating : null,
    userRatingCount:
      typeof data.userRatingCount === "number" ? data.userRatingCount : 0,
    googleMapsUri: data.googleMapsUri ?? null,
    reviews: (data.reviews ?? []).map((review) => ({
      author: review.authorAttribution?.displayName ?? "Client",
      authorPhoto: review.authorAttribution?.photoUri ?? null,
      authorUri: review.authorAttribution?.uri ?? null,
      rating: typeof review.rating === "number" ? review.rating : 0,
      text: review.text?.text ?? "",
      relativePublishTimeDescription:
        review.relativePublishTimeDescription ?? "",
      publishTime: review.publishTime ?? null,
      reply: null,
    })),
    source: "places",
  };
}

/** Renvoie tous les avis disponibles, ou null si aucune source n'est utilisable. */
export async function getGoogleReviews(): Promise<GoogleReviewsData | null> {
  try {
    const full = await fetchFromBusinessProfile();
    if (full) return full;
  } catch (error) {
    console.error("Business Profile fetch failed:", error);
  }

  try {
    const places = await fetchFromPlaces();
    if (places) return places;
  } catch (error) {
    console.error("Places fetch failed:", error);
  }

  // Dernier repli : avis copiés à la main dans src/data/google-reviews-static.ts.
  if (STATIC_REVIEWS.length === 0) return null;

  return {
    name: "France Courtier",
    rating: STATIC_RATING,
    userRatingCount: STATIC_REVIEW_COUNT,
    googleMapsUri: STATIC_MAPS_URL,
    reviews: STATIC_REVIEWS,
    source: "static",
  };
}
