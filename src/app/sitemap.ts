import type {MetadataRoute} from "next";
import {GUIDES} from "@/lib/guides";
import {SITE_URL} from "@/lib/site";

// Pages publiques (l’admin et les API sont exclus, voir robots.ts).
// Ajoutez ici toute nouvelle page de src/app/(site)/.
const PAGES: {path: string; priority: number}[] = [
  {path: "/", priority: 1},
  {path: "/pret-immobilier", priority: 0.9},
  {path: "/rachat-credit", priority: 0.9},
  {path: "/assurance-emprunteur", priority: 0.9},
  {path: "/courtier-credit-immobilier-lille", priority: 0.9},
  {path: "/simulateur", priority: 0.8},
  {path: "/devis", priority: 0.8},
  {path: "/guides", priority: 0.7},
  {path: "/a-propos", priority: 0.6},
  {path: "/avis", priority: 0.6},
  {path: "/contact", priority: 0.6},
  {path: "/partenaires", priority: 0.5},
  {path: "/mentions-legales", priority: 0.2},
  {path: "/politique-de-confidentialite", priority: 0.2},
];

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...PAGES.map(({path, priority}) => ({url: `${SITE_URL}${path === "/" ? "" : path}`, priority})),
    ...GUIDES.map((guide) => ({
      url: `${SITE_URL}/guides/${guide.slug}`,
      lastModified: guide.updatedAt,
      priority: 0.7,
    })),
  ];
}
