// src/lib/devis-labels.ts
// Libellés français des valeurs stockées dans `devis_requests`, partagés par le
// dashboard admin et les e-mails (serveur comme client : aucune dépendance).

export function formatProjectType(value: string | null) {
  switch (value) {
    case "achat-residence-principale":
      return "Achat résidence principale";
    case "investissement-locatif":
      return "Investissement locatif";
    case "rachat-credit":
      return "Rachat de crédit";
    case "assurance-emprunteur":
      return "Assurance emprunteur";
    default:
      return "Non renseigné";
  }
}

export function formatProfessionalStatus(value: string | null) {
  switch (value) {
    case "salarie":
      return "Salarié";
    case "independant":
      return "Indépendant";
    case "fonctionnaire":
      return "Fonctionnaire";
    case "retraite":
      return "Retraité";
    default:
      return "Non renseigné";
  }
}

export function formatContactTime(value: string | null) {
  switch (value) {
    case "matin":
      return "Matin";
    case "apres-midi":
      return "Après-midi";
    case "soir":
      return "Soir";
    default:
      return "—";
  }
}

export function formatCurrency(value: number | null) {
  if (value === null) return "—";

  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatDevisStatus(status: string) {
  switch (status) {
    case "in_review":
      return "En cours";
    case "completed":
      return "Traité";
    case "accepted":
      return "Accepté";
    case "cancelled":
      return "Annulé";
    case "archived":
      return "Archivé";
    default:
      return "Nouveau";
  }
}
