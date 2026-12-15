// src/lib/guides.ts
// Guides pratiques (/guides). Les chiffres viennent de la configuration des
// simulateurs (src/lib/simulateurs/config.ts) pour rester cohérents avec eux :
// mettez-les à jour là-bas. Les règles citées (HCSF, loi Lemoine…) sont à
// revoir à chaque `updatedAt`.
import {SIMULATEUR_CONFIG} from "@/lib/simulateurs/config";
import type {SimulatorKind} from "@/lib/simulateurs/types";

const {pret, assurance} = SIMULATEUR_CONFIG;

const percent = (value: number, digits = 0) =>
  new Intl.NumberFormat("fr-FR", {
    style: "percent",
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(value);

const euros = (value: number) =>
  new Intl.NumberFormat("fr-FR", {style: "currency", currency: "EUR", maximumFractionDigits: 0}).format(
    Math.round(value),
  );

export type GuideBlock =
  | {type: "p"; text: string}
  | {type: "list"; items: string[]}
  | {type: "example"; title: string; lines: string[]};

export type Guide = {
  slug: string;
  title: string;
  /** Meta description et chapô de la carte. */
  description: string;
  category: string;
  /** ISO (AAAA-MM-JJ) : date de dernière revue du contenu. */
  updatedAt: string;
  readingMinutes: number;
  intro: string;
  sections: {heading: string; blocks: GuideBlock[]}[];
  simulator: SimulatorKind;
  service: {href: string; label: string};
};

// Exemple d’endettement : revenus de 4 000 €.
const income = 4000;
const maxPayment = income * pret.maxDebtRatio;
const carLoan = 250;

// Exemple de frais de notaire : bien à 200 000 €.
const price = 200000;

// Exemple d’assurance : 250 000 € empruntés, assuré de 35 ans.
const capital = 250000;
const delegationRate35 = assurance.delegationRateByAge.find((t) => 35 <= t.maxAge)!.rate;
const bankCost = capital * assurance.bankGroupRate;
const delegationCost = capital * delegationRate35;

export const GUIDES: Guide[] = [
  {
    slug: "taux-endettement-35-pourcent",
    title: "Taux d’endettement : comprendre la règle des 35 %",
    description:
      "Comment les banques calculent votre taux d’endettement, ce que prévoit la règle du HCSF et comment améliorer votre dossier de prêt immobilier.",
    category: "Prêt immobilier",
    updatedAt: "2026-12-15",
    readingMinutes: 5,
    intro:
      "Avant d’accorder un prêt immobilier, la banque regarde d’abord la part de vos revenus consacrée au remboursement de vos crédits. C’est le taux d’endettement : il décide en grande partie du montant que vous pouvez emprunter.",
    simulator: "pret",
    service: {href: "/pret-immobilier", label: "Notre accompagnement en prêt immobilier"},
    sections: [
      {
        heading: "Comment se calcule le taux d’endettement ?",
        blocks: [
          {
            type: "p",
            text: "On additionne toutes vos mensualités de crédit, assurance emprunteur comprise (le futur prêt immobilier et les crédits en cours), puis on les divise par vos revenus nets mensuels avant impôt.",
          },
          {
            type: "list",
            items: [
              "Salaires et traitements : le net avant impôt, primes régulières comprises.",
              "Revenus d’indépendant : en général la moyenne de plusieurs exercices.",
              "Revenus locatifs : souvent retenus en partie seulement, pour tenir compte de la vacance et des charges.",
            ],
          },
          {
            type: "example",
            title: "Exemple",
            lines: [
              `Revenus du foyer : ${euros(income)} par mois.`,
              `Plafond de ${percent(pret.maxDebtRatio)} : ${euros(maxPayment)} de mensualités au total.`,
              `Avec un crédit auto de ${euros(carLoan)} par mois, il reste ${euros(maxPayment - carLoan)} pour le prêt immobilier, assurance comprise.`,
            ],
          },
        ],
      },
      {
        heading: "La règle du HCSF",
        blocks: [
          {
            type: "p",
            text: `Depuis janvier 2022, les recommandations du Haut Conseil de stabilité financière (HCSF) s’imposent aux banques : le taux d’endettement ne doit pas dépasser ${percent(pret.maxDebtRatio)}, assurance comprise, et la durée du prêt est limitée à ${pret.maxYearsExisting} ans. Elle peut atteindre ${pret.maxYearsNew} ans pour un achat dans le neuf ou avec d’importants travaux, lorsque le remboursement commence après un différé.`,
          },
          {
            type: "p",
            text: "Les banques peuvent toutefois accorder une part limitée de leurs prêts (20 %) au-delà de ces limites, en priorité pour l’achat de la résidence principale. Ces dérogations vont aux dossiers les plus solides : c’est là qu’un dossier bien présenté fait la différence.",
          },
        ],
      },
      {
        heading: "Le reste à vivre compte aussi",
        blocks: [
          {
            type: "p",
            text: "Le taux d’endettement ne suffit pas : la banque vérifie aussi ce qu’il vous reste chaque mois une fois les crédits payés. Il n’existe pas de seuil officiel ; il dépend de la taille du foyer, de vos charges et de la banque. Avec des revenus élevés, un taux proche de 35 % passe plus facilement qu’avec des revenus modestes.",
          },
        ],
      },
      {
        heading: "Comment améliorer votre dossier ?",
        blocks: [
          {
            type: "list",
            items: [
              "Solder ou regrouper les petits crédits à la consommation avant la demande.",
              "Augmenter l’apport pour réduire le montant emprunté.",
              "Ajuster la durée du prêt, dans la limite autorisée.",
              "Choisir une assurance emprunteur moins chère : elle est comprise dans le calcul.",
              "Présenter des comptes bien tenus, sans découvert, dans les mois qui précèdent.",
            ],
          },
        ],
      },
    ],
  },
  {
    slug: "frais-de-notaire",
    title: "Frais de notaire : combien prévoir pour votre achat ?",
    description:
      "Ce que recouvrent les frais de notaire, leur montant dans l’ancien et dans le neuf, et comment les intégrer à votre plan de financement.",
    category: "Prêt immobilier",
    updatedAt: "2026-12-15",
    readingMinutes: 4,
    intro:
      "Les « frais de notaire » s’ajoutent au prix du bien et doivent être prévus dès le début du projet. Ils sont le plus souvent financés par l’apport : les connaître permet de calculer précisément ce que vous devez emprunter.",
    simulator: "pret",
    service: {href: "/pret-immobilier", label: "Notre accompagnement en prêt immobilier"},
    sections: [
      {
        heading: "Que recouvrent les frais de notaire ?",
        blocks: [
          {
            type: "p",
            text: "Malgré leur nom, ils vont en grande partie à l’État et aux collectivités. Ils comprennent :",
          },
          {
            type: "list",
            items: [
              "les droits de mutation (taxes sur la vente), qui en représentent la plus grande part ;",
              "la rémunération du notaire, fixée par un tarif réglementé ;",
              "les débours : sommes avancées par le notaire pour obtenir les documents nécessaires (cadastre, urbanisme…).",
            ],
          },
          {
            type: "p",
            text: "Les frais de la garantie du prêt (hypothèque ou caution) sont à prévoir en plus : ils dépendent de la solution retenue avec la banque.",
          },
        ],
      },
      {
        heading: "Ancien ou neuf : des montants très différents",
        blocks: [
          {
            type: "p",
            text: `Dans l’ancien, comptez environ ${percent(pret.notaryFeesExisting, 1)} du prix du bien. Dans le neuf, les droits de mutation sont réduits : les frais tournent autour de ${percent(pret.notaryFeesNew, 1)}.`,
          },
          {
            type: "example",
            title: `Pour un bien à ${euros(price)}`,
            lines: [
              `Dans l’ancien : environ ${euros(price * pret.notaryFeesExisting)}.`,
              `Dans le neuf : environ ${euros(price * pret.notaryFeesNew)}.`,
            ],
          },
          {
            type: "p",
            text: "Le taux exact dépend du département : depuis 2025, les départements peuvent relever temporairement les droits de mutation, les primo-accédants qui achètent leur résidence principale en étant exonérés. Le notaire vous donne le montant précis avant la signature.",
          },
        ],
      },
      {
        heading: "Comment les financer ?",
        blocks: [
          {
            type: "p",
            text: "Les banques attendent en général un apport qui couvre au moins les frais de notaire et de garantie. Un financement plus large est parfois possible pour les profils les plus solides (revenus confortables, épargne restante, jeunes actifs à fort potentiel), mais il reste l’exception.",
          },
          {
            type: "p",
            text: "Si le bien est vendu avec des meubles (cuisine équipée, électroménager…), leur valeur peut être indiquée à part dans l’acte : elle n’est pas soumise aux droits de mutation. Le montant doit rester réaliste et justifié par une liste.",
          },
        ],
      },
    ],
  },
  {
    slug: "changer-assurance-emprunteur-loi-lemoine",
    title: "Changer d’assurance emprunteur avec la loi Lemoine",
    description:
      "Résiliation à tout moment, équivalence des garanties, questionnaire de santé supprimé sous conditions : ce que permet la loi Lemoine et combien vous pouvez économiser.",
    category: "Assurance emprunteur",
    updatedAt: "2026-12-15",
    readingMinutes: 5,
    intro:
      "L’assurance emprunteur peut représenter une part importante du coût total d’un prêt immobilier. Depuis la loi Lemoine, vous pouvez en changer à tout moment, sans frais, pour un contrat moins cher aux garanties équivalentes.",
    simulator: "assurance",
    service: {href: "/assurance-emprunteur", label: "Notre accompagnement en assurance emprunteur"},
    sections: [
      {
        heading: "Ce que change la loi Lemoine",
        blocks: [
          {
            type: "list",
            items: [
              "Résiliation à tout moment, sans frais ni pénalité, pour tous les prêts immobiliers (depuis le 1er septembre 2022 pour les contrats en cours).",
              "Le nouveau contrat doit offrir un niveau de garanties équivalent à celui exigé par la banque.",
              "La banque a 10 jours ouvrés pour répondre ; un refus doit être motivé, et elle ne peut pas modifier le taux du prêt en contrepartie.",
            ],
          },
        ],
      },
      {
        heading: "Le questionnaire de santé supprimé, sous conditions",
        blocks: [
          {
            type: "p",
            text: `Aucun questionnaire de santé ne peut être demandé si la part assurée ne dépasse pas ${euros(assurance.noQuestionnaireCapital)} par personne (tous prêts immobiliers confondus) et si le prêt se termine avant le ${assurance.noQuestionnaireEndAge}e anniversaire de l’assuré.`,
          },
          {
            type: "p",
            text: "Le droit à l’oubli a aussi été raccourci : après un cancer ou une hépatite C, il n’y a plus rien à déclarer 5 ans après la fin du protocole thérapeutique, en l’absence de rechute.",
          },
        ],
      },
      {
        heading: "Combien pouvez-vous économiser ?",
        blocks: [
          {
            type: "p",
            text: "Le contrat groupe proposé par la banque applique souvent le même tarif à tous les emprunteurs. Une assurance individuelle tient compte de votre âge et de votre profil : pour un emprunteur jeune et non fumeur, l’écart peut être important.",
          },
          {
            type: "example",
            title: `Exemple indicatif : ${euros(capital)} empruntés, assuré de 35 ans`,
            lines: [
              `Contrat de la banque (${percent(assurance.bankGroupRate, 2)} par an) : environ ${euros(bankCost)} par an.`,
              `Assurance individuelle (${percent(delegationRate35, 2)} par an) : environ ${euros(delegationCost)} par an.`,
              `Économie : environ ${euros(bankCost - delegationCost)} par an, avant comparaison précise des garanties.`,
            ],
          },
        ],
      },
      {
        heading: "Les étapes pour changer d’assurance",
        blocks: [
          {
            type: "list",
            items: [
              "Récupérer la fiche standardisée d’information et les garanties exigées par votre banque.",
              "Obtenir une offre aux garanties équivalentes, moins chère.",
              "Envoyer à la banque la demande de substitution avec le nouveau contrat.",
              "Après acceptation, la banque émet un avenant à l’offre de prêt ; l’ancien contrat est résilié.",
            ],
          },
        ],
      },
    ],
  },
];

export function getGuide(slug: string): Guide | undefined {
  return GUIDES.find((guide) => guide.slug === slug);
}

export function formatGuideDate(iso: string): string {
  return new Intl.DateTimeFormat("fr-FR", {dateStyle: "long", timeZone: "Europe/Paris"}).format(
    new Date(`${iso}T12:00:00Z`),
  );
}
