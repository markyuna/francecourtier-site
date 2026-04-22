import {setRequestLocale} from "next-intl/server";
import AboutPageClient, {
  type AboutPageContent,
} from "@/components/about/AboutPageClient";

type Props = {
  params: Promise<{locale: string}>;
};

const content = {
  fr: {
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
  },
  en: {
    eyebrow: "About France Courtier",
    title: "Expert guidance to finance your projects with confidence.",
    description:
      "France Courtier supports you with mortgage brokerage, loan consolidation and borrower insurance through a clear, human and efficient approach.",
    introLabel: "Who are we?",
    introTitle: "A reliable partner for your financing",
    introText:
      "We simplify the process, defend your interests and look for a solution tailored to your profile.",
    highlightTitle: "Our commitment",
    highlightText:
      "We negotiate with trusted partners to secure strong and competitive conditions.",
    brandQuote:
      "Demanding brokerage designed for simpler, safer and better negotiated decisions.",
    expertiseLabel: "Expertise",
    methodLabel: "Method",
    trustLabel: "Trust",
    contactLabel: "Contact",
    metricsLabel: "Key metrics",
    pillarsTitle: "Our areas of expertise",
    pillarsDescription:
      "Three complementary expertises to structure, optimize and secure your project.",
    pillars: [
      {
        title: "Mortgage brokerage",
        text: "We look for financing that fits both your property project and your profile.",
      },
      {
        title: "Loan consolidation",
        text: "We combine your loans to clarify your budget and reduce monthly payments.",
      },
      {
        title: "Borrower insurance",
        text: "We compare coverage and pricing to offer competitive protection.",
      },
    ],
    processTitle: "Our method",
    processDescription:
      "A smooth, structured process to help you move forward clearly at every stage.",
    process: [
      {
        title: "Analysis",
        text: "We assess your situation and the feasibility of your project.",
      },
      {
        title: "Negotiation",
        text: "We consult our partners to obtain the strongest available offers.",
      },
      {
        title: "Follow-up",
        text: "We stay by your side until your file is fully completed.",
      },
    ],
    stats: [
      {value: 100, suffix: "%", label: "Personalized support"},
      {value: 3, suffix: "", label: "Core areas of expertise"},
      {value: 1, suffix: "", label: "French market mastery"},
    ],
    valuesTitle: "Why choose France Courtier?",
    values: [
      "A human and tailored approach",
      "Strong knowledge of the French market",
      "Optimized negotiation",
      "Clear and responsive support",
    ],
    ctaTitle: "Let’s discuss your project",
    ctaText:
      "Whether you are just starting out or ready to move forward, we are here to guide you.",
    ctaButton: "Contact us",
  },
  es: {
    eyebrow: "Sobre France Courtier",
    title: "Acompañamiento experto para financiar tus proyectos con confianza.",
    description:
      "France Courtier te acompaña en préstamo inmobiliario, reunificación de créditos y seguro del préstamo con un enfoque claro, humano y eficaz.",
    introLabel: "¿Quiénes somos?",
    introTitle: "Un socio fiable para tu financiación",
    introText:
      "Simplificamos tus gestiones, defendemos tus intereses y buscamos una solución adaptada a tu perfil.",
    highlightTitle: "Nuestro compromiso",
    highlightText:
      "Negociamos con socios reconocidos para conseguir condiciones sólidas y competitivas.",
    brandQuote:
      "Un corretaje exigente, pensado para decisiones más simples, más seguras y mejor negociadas.",
    expertiseLabel: "Especialización",
    methodLabel: "Método",
    trustLabel: "Confianza",
    contactLabel: "Contacto",
    metricsLabel: "Indicadores clave",
    pillarsTitle: "Nuestras áreas de especialización",
    pillarsDescription:
      "Tres especialidades complementarias para estructurar, optimizar y asegurar tu proyecto.",
    pillars: [
      {
        title: "Préstamo inmobiliario",
        text: "Buscamos una financiación coherente con tu proyecto y tu perfil.",
      },
      {
        title: "Reagrupación de créditos",
        text: "Reunimos tus créditos para clarificar tu presupuesto y reducir cuotas.",
      },
      {
        title: "Seguro del prestatario",
        text: "Comparamos coberturas y tarifas para proponerte una protección competitiva.",
      },
    ],
    processTitle: "Nuestro método",
    processDescription:
      "Un acompañamiento fluido y estructurado para avanzar con claridad en cada etapa.",
    process: [
      {
        title: "Análisis",
        text: "Estudiamos tu situación y la viabilidad de tu proyecto.",
      },
      {
        title: "Negociación",
        text: "Consultamos a nuestros socios para obtener las mejores ofertas.",
      },
      {
        title: "Seguimiento",
        text: "Seguimos a tu lado hasta la finalización completa del expediente.",
      },
    ],
    stats: [
      {value: 100, suffix: "%", label: "Acompañamiento personalizado"},
      {value: 3, suffix: "", label: "Áreas de especialización"},
      {value: 1, suffix: "", label: "Mercado francés dominado"},
    ],
    valuesTitle: "¿Por qué elegir France Courtier?",
    values: [
      "Un enfoque humano y personalizado",
      "Buen conocimiento del mercado francés",
      "Negociación optimizada",
      "Acompañamiento claro y ágil",
    ],
    ctaTitle: "Hablemos de tu proyecto",
    ctaText:
      "Tanto si estás empezando como si ya estás listo para avanzar, estamos aquí para orientarte.",
    ctaButton: "Contactarnos",
  },
} as const satisfies Record<string, AboutPageContent>;

export default async function AboutPage({params}: Props) {
  const {locale} = await params;
  setRequestLocale(locale);

  const pageContent = content[locale as keyof typeof content] ?? content.fr;

  return <AboutPageClient locale={locale} content={pageContent} />;
}