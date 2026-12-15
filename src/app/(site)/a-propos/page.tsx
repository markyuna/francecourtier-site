import type {Metadata} from "next";
import AboutPageClient, {
  type AboutPageContent,
} from "@/components/about/AboutPageClient";

export const metadata: Metadata = {
  title: "À propos",
  description:
    "France Courtier, courtier en prêts immobiliers, regroupement de crédits et assurance de prêt : notre approche, nos engagements et notre méthode.",
  alternates: {canonical: "/a-propos"},
};

const content: AboutPageContent = {
  eyebrow: "À propos de France Courtier",
  title: "Votre courtier en prêts immobiliers, regroupement de crédits et assurance de prêt.",
  description:
    "Nous mettons notre expertise et notre savoir-faire à votre service pour vous accompagner à chaque étape de vos projets de financement, dans les meilleures conditions du marché en France.",
  introLabel: "Qui sommes-nous ?",
  introTitle: "Un partenaire de confiance pour financer vos projets",
  introParagraphs: [
    "France Courtier est une entreprise spécialisée dans le courtage en prêts immobiliers, en regroupement de crédits et en assurance de prêt. Nous vous accompagnons dans toutes les étapes de votre financement.",
    "Nous travaillons en étroite collaboration avec les banques et organismes de crédit les plus réputés pour négocier à votre place les meilleurs taux d’intérêt et les conditions les plus avantageuses. Notre objectif : des solutions personnalisées pour optimiser vos emprunts et réaliser vos projets de manière sereine et efficace.",
  ],
  highlightTitle: "Notre engagement",
  highlightText:
    "Négocier pour vous auprès de partenaires reconnus afin d’obtenir des conditions solides, compétitives et adaptées à votre profil.",
  brandQuote:
    "Un courtage exigeant, pensé pour des décisions plus simples, plus sûres et mieux négociées.",
  expertiseLabel: "Expertise",
  methodLabel: "Méthode",
  trustLabel: "Confiance",
  contactLabel: "Contact",
  metricsLabel: "L’essentiel",
  advantagesLabel: "Nos avantages",
  advantagesTitle: "Les avantages de travailler avec France Courtier",
  advantagesDescription:
    "Un financement sur mesure, des services personnalisés et un accompagnement qui ne s’arrête pas à la signature.",
  advantages: [
    {
      title: "Financement sur mesure",
      points: [
        "Résidence principale ou secondaire",
        "Investissement locatif",
        "Regroupement de crédits",
        "Solution adaptée à votre profil emprunteur",
      ],
      paragraphs: [
        "Chaque projet est unique et mérite une attention particulière. Nous mettons tout en œuvre pour vous proposer des solutions de financement sur mesure, adaptées à vos besoins et à votre profil emprunteur. Que vous souhaitiez acheter votre résidence principale, investir dans un bien locatif ou regrouper vos crédits, nous sommes là pour vous aider.",
        "Notre équipe de courtiers expérimentés étudie avec vous votre dossier, vous aide à constituer votre demande de prêt et négocie pour vous les meilleures conditions auprès de ses partenaires financiers.",
      ],
    },
    {
      title: "Services personnalisés",
      points: [
        "Écoute attentive de vos besoins",
        "Solutions adaptées à votre situation",
        "Frais de courtage expliqués clairement",
        "Commissions des partenaires communiquées",
      ],
      paragraphs: [
        "La satisfaction de nos clients est au cœur de notre démarche. Nous prenons le temps de comprendre vos attentes et votre situation pour vous proposer les solutions les plus adaptées.",
        "Nous sommes également transparents sur nos tarifs : nous vous expliquons clairement nos frais de courtage ainsi que les éventuelles commissions perçues auprès de nos partenaires financiers. Vous avez ainsi une vision claire de nos services et de leur coût, sans mauvaise surprise.",
      ],
    },
    {
      title: "Accompagnement de A à Z",
      points: [
        "Constitution et dépôt complets du dossier",
        "Suivi auprès des banques et assureurs",
        "Présence jusqu’à la signature de l’offre",
        "Disponibilité même après la signature",
      ],
      paragraphs: [
        "Un projet de financement implique de nombreuses démarches : pièces justificatives, échanges avec les banques, comparaison des offres, délais à respecter. Nous prenons tout cela en charge pour que vous puissiez vous concentrer sur votre projet.",
        "Vous bénéficiez d’un interlocuteur dédié, réactif et disponible, qui vous tient informé de l’avancement de votre dossier. Nous restons à vos côtés jusqu’à la signature de votre contrat de prêt, et même après, pour répondre à vos questions et vous accompagner en cas de besoin : renégociation, rachat de crédit ou changement d’assurance.",
      ],
    },
  ],
  pillarsTitle: "Nos domaines d’expertise",
  pillarsDescription:
    "Trois expertises complémentaires pour structurer, optimiser et sécuriser votre projet.",
  pillars: [
    {
      title: "Prêt immobilier",
      text: "Achat, construction ou investissement locatif : nous recherchons le financement le plus cohérent avec votre projet et votre profil, au meilleur taux.",
    },
    {
      title: "Regroupement de crédits",
      text: "Nous réunissons vos crédits en un seul pour clarifier votre budget, alléger vos mensualités et retrouver de la marge de manœuvre.",
    },
    {
      title: "Assurance de prêt",
      text: "Nous comparons garanties et tarifs pour vous proposer une couverture adaptée et compétitive, avec la possibilité de changer d’assurance.",
    },
  ],
  processTitle: "Notre méthode",
  processDescription:
    "Un accompagnement structuré pour avancer avec clarté à chaque étape.",
  process: [
    {
      title: "Étude du projet",
      text: "Nous analysons votre situation, votre capacité d’emprunt et la faisabilité de votre projet.",
    },
    {
      title: "Négociation",
      text: "Nous constituons votre dossier et consultons nos partenaires pour obtenir les meilleures offres.",
    },
    {
      title: "Signature",
      text: "Nous vous aidons à comparer les offres, à choisir la plus adaptée et à finaliser votre contrat de prêt.",
    },
    {
      title: "Suivi",
      text: "Nous restons disponibles après la signature pour répondre à vos questions et vous conseiller.",
    },
  ],
  stats: [
    {value: 3, suffix: "", label: "Expertises complémentaires"},
    {value: 1, suffix: "", label: "Interlocuteur dédié"},
    {value: 100, suffix: "%", label: "Transparence sur nos frais"},
  ],
  valuesTitle: "Pourquoi choisir France Courtier ?",
  values: [
    "Des solutions personnalisées selon votre profil",
    "Des partenariats avec des banques et organismes de crédit reconnus",
    "Une négociation optimisée des taux et des conditions",
    "Une transparence totale sur nos frais et commissions",
    "Un accompagnement clair, réactif et durable",
  ],
  ctaTitle: "Parlons de votre projet",
  ctaText:
    "Que votre réflexion débute ou soit déjà avancée, notre équipe est là pour vous guider et trouver la meilleure solution.",
  ctaButton: "Nous contacter",
};

export default function AboutPage() {
  return <AboutPageClient content={content} />;
}
