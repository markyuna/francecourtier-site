import AboutPageClient, {
  type AboutPageContent,
} from "@/components/about/AboutPageClient";

const content: AboutPageContent = {
  eyebrow: "À propos de France Courtier",
  title: "Un accompagnement expert pour financer vos projets avec confiance.",
  description:
    "France Courtier vous accompagne en prêt immobilier, regroupement de crédits et assurance emprunteur avec une approche claire, humaine et efficace.",
  introLabel: "Qui sommes-nous ?",
  introTitle: "Un partenaire fiable pour votre financement",
  introText:
    "Nous simplifions vos démarches, défendons vos intérêts et recherchons une solution adaptée à votre profil.",
  highlightTitle: "Notre engagement",
  highlightText:
    "Nous négocions avec des partenaires reconnus pour obtenir des conditions solides et compétitives.",
  brandQuote:
    "Un courtage exigeant, pensé pour des décisions plus simples, plus sûres et mieux négociées.",
  expertiseLabel: "Expertise",
  methodLabel: "Méthode",
  trustLabel: "Confiance",
  contactLabel: "Contact",
  metricsLabel: "Indicateurs clés",
  pillarsTitle: "Nos domaines d’expertise",
  pillarsDescription:
    "Trois expertises complémentaires pour structurer, optimiser et sécuriser votre projet.",
  pillars: [
    {
      title: "Prêt immobilier",
      text: "Nous recherchons un financement cohérent avec votre projet et votre profil.",
    },
    {
      title: "Regroupement de crédits",
      text: "Nous réunissons vos crédits pour clarifier votre budget et alléger vos mensualités.",
    },
    {
      title: "Assurance emprunteur",
      text: "Nous comparons garanties et tarifs pour proposer une couverture compétitive.",
    },
  ],
  processTitle: "Notre méthode",
  processDescription:
    "Un accompagnement fluide et structuré pour avancer avec clarté à chaque étape.",
  process: [
    {
      title: "Analyse",
      text: "Nous étudions votre situation et la faisabilité de votre projet.",
    },
    {
      title: "Négociation",
      text: "Nous consultons nos partenaires pour obtenir les meilleures offres.",
    },
    {
      title: "Suivi",
      text: "Nous restons à vos côtés jusqu’à la finalisation de votre dossier.",
    },
  ],
  stats: [
    {value: 100, suffix: "%", label: "Accompagnement personnalisé"},
    {value: 3, suffix: "", label: "Expertises complémentaires"},
    {value: 1, suffix: "", label: "Marché français maîtrisé"},
  ],
  valuesTitle: "Pourquoi choisir France Courtier ?",
  values: [
    "Une approche humaine et personnalisée",
    "Une bonne lecture du marché français",
    "Une négociation optimisée",
    "Un accompagnement clair et réactif",
  ],
  ctaTitle: "Parlons de votre projet",
  ctaText:
    "Que votre réflexion débute ou soit déjà avancée, nous sommes là pour vous guider.",
  ctaButton: "Nous contacter",
};

export default function AboutPage() {
  return <AboutPageClient content={content} />;
}