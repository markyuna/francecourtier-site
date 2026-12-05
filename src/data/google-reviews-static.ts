import type { PublicGoogleReview } from "@/lib/google-reviews";

// Avis Google copiés à la main (texte exact, sans modification), utilisés tant
// que l'API Google n'est pas configurée. Ne mettre ici que de vrais avis.
//
// Exemple d'entrée :
// {
//   author: "Prénom N.",
//   authorPhoto: null,
//   authorUri: null,
//   rating: 5,
//   text: "Texte exact de l'avis…",
//   relativePublishTimeDescription: "il y a 2 mois",
//   publishTime: null,
//   reply: null,
// },
export const STATIC_REVIEWS: PublicGoogleReview[] = [];

// Chiffres réels affichés sur la fiche Google (note moyenne et nombre d'avis).
export const STATIC_RATING: number | null = null;
export const STATIC_REVIEW_COUNT = 0;
export const STATIC_MAPS_URL: string | null = null;
