// src/lib/site.ts
// Adresse publique du site et données structurées (schema.org) partagées.
import {LEGAL} from "@/lib/legal";

export const SITE_URL = "https://francecourtier.fr";

/**
 * Le cabinet, décrit pour les moteurs de recherche. Uniquement des informations
 * déjà publiées sur le site : l’adresse n’est ajoutée que lorsqu’elle est
 * renseignée dans src/lib/legal.ts (jamais de valeur supposée).
 */
export function organizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "FinancialService",
    "@id": `${SITE_URL}/#organisation`,
    name: LEGAL.brand,
    url: SITE_URL,
    logo: `${SITE_URL}/images/logos/logo.png`,
    image: `${SITE_URL}/images/logos/logo.png`,
    description:
      "Courtier en crédit immobilier à Lille : prêt immobilier, rachat de crédits et assurance emprunteur.",
    telephone: LEGAL.phoneHref.replace("tel:", ""),
    email: LEGAL.email,
    areaServed: [
      {"@type": "City", name: "Lille"},
      {"@type": "AdministrativeArea", name: "Hauts-de-France"},
    ],
    ...(LEGAL.address
      ? {address: {"@type": "PostalAddress", streetAddress: LEGAL.address, addressCountry: "FR"}}
      : {}),
  };
}

export function breadcrumbJsonLd(items: {name: string; path: string}[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: `${SITE_URL}${item.path}`,
    })),
  };
}
