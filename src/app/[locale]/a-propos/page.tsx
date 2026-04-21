import { setRequestLocale } from "next-intl/server";
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  FileSearch,
  Handshake,
  HeartHandshake,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

type Props = {
  params: Promise<{ locale: string }>;
};

const content = {
  fr: {
    eyebrow: "À propos de France Courtier",
    title: "Un accompagnement expert pour financer vos projets en toute confiance.",
    description:
      "France Courtier est une entreprise spécialisée dans le courtage en prêts immobiliers, en regroupement de crédits et en assurance emprunteur. Nous vous accompagnons à chaque étape avec une approche claire, humaine et exigeante, afin d’obtenir les meilleures conditions du marché en France.",
    introLabel: "Qui sommes-nous ?",
    introTitle: "Un partenaire de confiance pour vos projets de financement",
    introText:
      "Nous mettons à votre disposition notre expertise et notre savoir-faire pour vous aider à construire, sécuriser et optimiser votre financement. Notre mission est de simplifier vos démarches, de défendre vos intérêts et de vous proposer des solutions sur mesure, adaptées à votre profil comme à vos objectifs.",
    highlightTitle: "Notre engagement",
    highlightText:
      "Nous travaillons en étroite collaboration avec les banques et les organismes de crédit les plus réputés pour négocier pour vous les meilleurs taux d’intérêt et les conditions les plus avantageuses.",
    stats: [
      { value: "100%", label: "Accompagnement personnalisé" },
      { value: "3", label: "Expertises complémentaires" },
      { value: "France", label: "Marché analysé et négocié" },
    ],
    pillarsTitle: "Nos domaines d’expertise",
    pillarsDescription:
      "Une expertise complète pour répondre à chaque étape de votre projet, de l’étude du dossier à l’obtention de votre financement.",
    pillars: [
      {
        title: "Prêt immobilier",
        text: "Nous vous aidons à obtenir un financement adapté à votre achat immobilier, en recherchant les meilleures conditions selon votre situation.",
      },
      {
        title: "Regroupement de crédits",
        text: "Nous analysons votre endettement global afin de réunir vos crédits et alléger vos mensualités avec une solution structurée et lisible.",
      },
      {
        title: "Assurance emprunteur",
        text: "Nous comparons les garanties et les tarifs pour vous proposer une assurance compétitive, protectrice et cohérente avec votre prêt.",
      },
    ],
    processTitle: "Notre méthode",
    processDescription:
      "Un accompagnement fluide, transparent et orienté résultat pour vous faire gagner du temps et sécuriser votre projet.",
    process: [
      {
        title: "Analyse de votre situation",
        text: "Nous étudions votre profil, vos objectifs et la faisabilité de votre projet avec précision.",
      },
      {
        title: "Recherche et négociation",
        text: "Nous sollicitons nos partenaires bancaires et financiers pour obtenir les meilleures offres disponibles.",
      },
      {
        title: "Suivi jusqu’à la signature",
        text: "Nous restons à vos côtés à chaque étape pour simplifier les échanges et vous faire avancer sereinement.",
      },
    ],
    valuesTitle: "Pourquoi choisir France Courtier ?",
    values: [
      "Une approche humaine et personnalisée",
      "Une parfaite connaissance du marché français",
      "Une négociation optimisée auprès de partenaires reconnus",
      "Un accompagnement clair, réactif et rassurant",
    ],
    ctaTitle: "Parlons de votre projet",
    ctaText:
      "Que vous soyez au début de votre réflexion ou déjà prêt à financer votre projet, nous sommes à vos côtés pour vous orienter dans les meilleures conditions.",
    ctaButton: "Nous contacter",
  },
  en: {
    eyebrow: "About France Courtier",
    title: "Expert guidance to finance your projects with confidence.",
    description:
      "France Courtier specializes in mortgage brokerage, loan consolidation and borrower insurance. We support you at every stage with a clear, human and demanding approach to secure the best market conditions in France.",
    introLabel: "Who are we?",
    introTitle: "A trusted partner for your financing projects",
    introText:
      "We put our expertise and know-how at your service to help you structure, secure and optimize your financing. Our mission is to simplify every step, defend your interests and deliver tailored solutions aligned with your profile and goals.",
    highlightTitle: "Our commitment",
    highlightText:
      "We work closely with leading banks and credit institutions to negotiate the best interest rates and the most favorable terms on your behalf.",
    stats: [
      { value: "100%", label: "Personalized support" },
      { value: "3", label: "Core areas of expertise" },
      { value: "France", label: "Market expertise and negotiation" },
    ],
    pillarsTitle: "Our areas of expertise",
    pillarsDescription:
      "Comprehensive support for every stage of your project, from file analysis to securing your financing.",
    pillars: [
      {
        title: "Mortgage brokerage",
        text: "We help you secure financing suited to your property purchase by identifying the most relevant terms for your situation.",
      },
      {
        title: "Loan consolidation",
        text: "We review your full debt structure to combine your loans and reduce monthly payments through a clear, structured solution.",
      },
      {
        title: "Borrower insurance",
        text: "We compare coverage and pricing to offer competitive insurance that remains protective and aligned with your loan.",
      },
    ],
    processTitle: "Our method",
    processDescription:
      "A smooth, transparent and results-driven process designed to save you time and secure your project.",
    process: [
      {
        title: "Profile analysis",
        text: "We assess your situation, objectives and project feasibility with precision.",
      },
      {
        title: "Search and negotiation",
        text: "We engage our banking and financing partners to obtain the strongest available offers.",
      },
      {
        title: "Support through completion",
        text: "We stay by your side at every step to simplify communication and help you move forward with peace of mind.",
      },
    ],
    valuesTitle: "Why choose France Courtier?",
    values: [
      "A human and personalized approach",
      "Strong knowledge of the French market",
      "Optimized negotiation with trusted partners",
      "Clear, responsive and reassuring support",
    ],
    ctaTitle: "Let’s discuss your project",
    ctaText:
      "Whether you are just starting to think about your financing or ready to move forward, we are here to guide you under the best possible conditions.",
    ctaButton: "Contact us",
  },
  es: {
    eyebrow: "Sobre France Courtier",
    title: "Acompañamiento experto para financiar tus proyectos con total confianza.",
    description:
      "France Courtier es una empresa especializada en corretaje de préstamos inmobiliarios, reunificación de créditos y seguro del préstamo. Te acompañamos en cada etapa con un enfoque claro, humano y exigente para conseguir las mejores condiciones del mercado en Francia.",
    introLabel: "¿Quiénes somos?",
    introTitle: "Un socio de confianza para tus proyectos de financiación",
    introText:
      "Ponemos a tu disposición nuestra experiencia y saber hacer para ayudarte a construir, asegurar y optimizar tu financiación. Nuestra misión es simplificar tus gestiones, defender tus intereses y proponerte soluciones a medida, adaptadas a tu perfil y a tus objetivos.",
    highlightTitle: "Nuestro compromiso",
    highlightText:
      "Trabajamos en estrecha colaboración con los bancos y organismos de crédito más reconocidos para negociar por ti los mejores tipos de interés y las condiciones más ventajosas.",
    stats: [
      { value: "100%", label: "Acompañamiento personalizado" },
      { value: "3", label: "Áreas de especialización" },
      { value: "Francia", label: "Mercado analizado y negociado" },
    ],
    pillarsTitle: "Nuestras áreas de especialización",
    pillarsDescription:
      "Una experiencia completa para acompañarte en cada etapa del proyecto, desde el análisis del expediente hasta la obtención de la financiación.",
    pillars: [
      {
        title: "Préstamo inmobiliario",
        text: "Te ayudamos a obtener una financiación adaptada a tu compra inmobiliaria, buscando las mejores condiciones según tu situación.",
      },
      {
        title: "Reagrupación de créditos",
        text: "Analizamos tu endeudamiento global para reunir tus créditos y reducir tus cuotas con una solución estructurada y clara.",
      },
      {
        title: "Seguro del prestatario",
        text: "Comparamos garantías y tarifas para proponerte un seguro competitivo, protector y coherente con tu préstamo.",
      },
    ],
    processTitle: "Nuestro método",
    processDescription:
      "Un acompañamiento fluido, transparente y orientado a resultados para ahorrarte tiempo y asegurar tu proyecto.",
    process: [
      {
        title: "Análisis de tu situación",
        text: "Estudiamos tu perfil, tus objetivos y la viabilidad de tu proyecto con precisión.",
      },
      {
        title: "Búsqueda y negociación",
        text: "Consultamos a nuestros socios bancarios y financieros para obtener las mejores ofertas disponibles.",
      },
      {
        title: "Seguimiento hasta la firma",
        text: "Permanecemos a tu lado en cada etapa para simplificar los intercambios y ayudarte a avanzar con tranquilidad.",
      },
    ],
    valuesTitle: "¿Por qué elegir France Courtier?",
    values: [
      "Un enfoque humano y personalizado",
      "Un conocimiento sólido del mercado francés",
      "Negociación optimizada con socios reconocidos",
      "Un acompañamiento claro, ágil y tranquilizador",
    ],
    ctaTitle: "Hablemos de tu proyecto",
    ctaText:
      "Tanto si estás al inicio de tu reflexión como si ya estás listo para financiar tu proyecto, estamos a tu lado para orientarte en las mejores condiciones.",
    ctaButton: "Contactarnos",
  },
} as const;

export default async function AboutPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = content[locale as keyof typeof content] ?? content.fr;

  const pillarIcons = [Building2, Handshake, ShieldCheck];
  const processIcons = [FileSearch, Sparkles, HeartHandshake];

  return (
    <main className="relative overflow-hidden bg-[#f7f4ef] text-neutral-900">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(201,169,97,0.18),transparent_30%),radial-gradient(circle_at_85%_20%,rgba(0,0,0,0.05),transparent_22%),linear-gradient(to_bottom,#f8f5ef,white_28%,#f5f1ea_100%)]" />
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#c7a15b]/50 to-transparent" />

      <section className="relative mx-auto max-w-7xl px-6 pb-16 pt-24 md:px-8 md:pb-20 md:pt-32">
        <div className="grid gap-12 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
          <div className="max-w-3xl">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#c7a15b]/25 bg-white/70 px-4 py-2 text-sm font-medium text-[#8b6a2d] backdrop-blur">
              <BadgeCheck className="h-4 w-4" />
              {t.eyebrow}
            </div>

            <h1 className="max-w-4xl text-4xl font-semibold leading-tight tracking-tight text-neutral-950 md:text-6xl">
              {t.title}
            </h1>

            <p className="mt-6 max-w-2xl text-base leading-8 text-neutral-600 md:text-lg">
              {t.description}
            </p>
          </div>

          <div className="relative">
            <div className="rounded-[32px] border border-white/60 bg-white/80 p-6 shadow-[0_25px_80px_rgba(0,0,0,0.08)] backdrop-blur">
              <p className="text-sm font-medium uppercase tracking-[0.22em] text-[#8b6a2d]">
                {t.highlightTitle}
              </p>
              <p className="mt-4 text-lg leading-8 text-neutral-700">
                {t.highlightText}
              </p>

              <div className="mt-8 grid gap-4 sm:grid-cols-3">
                {t.stats.map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-2xl border border-black/5 bg-[#faf7f2] px-4 py-5"
                  >
                    <p className="text-2xl font-semibold text-neutral-950">
                      {stat.value}
                    </p>
                    <p className="mt-1 text-sm leading-6 text-neutral-500">
                      {stat.label}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="relative mx-auto max-w-7xl px-6 py-10 md:px-8 md:py-14">
        <div className="grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
          <div className="rounded-[32px] border border-black/5 bg-white p-8 shadow-[0_20px_60px_rgba(0,0,0,0.05)] md:p-10">
            <p className="text-sm font-medium uppercase tracking-[0.22em] text-[#8b6a2d]">
              {t.introLabel}
            </p>
            <h2 className="mt-4 text-3xl font-semibold tracking-tight text-neutral-950 md:text-4xl">
              {t.introTitle}
            </h2>
            <p className="mt-6 text-base leading-8 text-neutral-600 md:text-lg">
              {t.introText}
            </p>
          </div>

          <div className="rounded-[32px] border border-[#c7a15b]/20 bg-[#111111] p-8 text-white shadow-[0_25px_80px_rgba(0,0,0,0.18)] md:p-10">
            <p className="text-sm font-medium uppercase tracking-[0.22em] text-[#d6b575]">
              France Courtier
            </p>
            <p className="mt-6 text-2xl font-medium leading-relaxed text-white/95 md:text-3xl">
              Une vision exigeante du courtage, au service de décisions plus simples,
              plus sûres et mieux négociées.
            </p>
          </div>
        </div>
      </section>

      <section className="relative mx-auto max-w-7xl px-6 py-14 md:px-8 md:py-20">
        <div className="max-w-3xl">
          <p className="text-sm font-medium uppercase tracking-[0.22em] text-[#8b6a2d]">
            Expertise
          </p>
          <h2 className="mt-4 text-3xl font-semibold tracking-tight text-neutral-950 md:text-5xl">
            {t.pillarsTitle}
          </h2>
          <p className="mt-5 text-base leading-8 text-neutral-600 md:text-lg">
            {t.pillarsDescription}
          </p>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-3">
          {t.pillars.map((pillar, index) => {
            const Icon = pillarIcons[index];

            return (
              <article
                key={pillar.title}
                className="group rounded-[30px] border border-black/5 bg-white p-7 shadow-[0_18px_50px_rgba(0,0,0,0.04)] transition-transform duration-300 hover:-translate-y-1"
              >
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#f6efe3] text-[#8b6a2d]">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-6 text-xl font-semibold text-neutral-950">
                  {pillar.title}
                </h3>
                <p className="mt-4 text-sm leading-7 text-neutral-600 md:text-base">
                  {pillar.text}
                </p>
              </article>
            );
          })}
        </div>
      </section>

      <section className="relative mx-auto max-w-7xl px-6 py-14 md:px-8 md:py-20">
        <div className="rounded-[36px] border border-black/5 bg-white p-8 shadow-[0_24px_70px_rgba(0,0,0,0.05)] md:p-10 lg:p-12">
          <div className="max-w-3xl">
            <p className="text-sm font-medium uppercase tracking-[0.22em] text-[#8b6a2d]">
              Méthode
            </p>
            <h2 className="mt-4 text-3xl font-semibold tracking-tight text-neutral-950 md:text-5xl">
              {t.processTitle}
            </h2>
            <p className="mt-5 text-base leading-8 text-neutral-600 md:text-lg">
              {t.processDescription}
            </p>
          </div>

          <div className="mt-10 grid gap-6 lg:grid-cols-3">
            {t.process.map((step, index) => {
              const Icon = processIcons[index];

              return (
                <div
                  key={step.title}
                  className="rounded-[28px] border border-black/5 bg-[#faf8f4] p-6"
                >
                  <div className="flex items-center gap-4">
                    <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-[#8b6a2d] shadow-sm">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="text-sm font-medium text-neutral-400">
                      0{index + 1}
                    </span>
                  </div>

                  <h3 className="mt-5 text-xl font-semibold text-neutral-950">
                    {step.title}
                  </h3>
                  <p className="mt-3 text-sm leading-7 text-neutral-600 md:text-base">
                    {step.text}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="relative mx-auto max-w-7xl px-6 py-14 md:px-8 md:py-20">
        <div className="grid gap-8 lg:grid-cols-[0.95fr_1.05fr]">
          <div className="rounded-[32px] border border-[#c7a15b]/20 bg-[#161616] p-8 text-white shadow-[0_22px_70px_rgba(0,0,0,0.15)] md:p-10">
            <p className="text-sm font-medium uppercase tracking-[0.22em] text-[#d6b575]">
              Confiance
            </p>
            <h2 className="mt-4 text-3xl font-semibold tracking-tight md:text-4xl">
              {t.valuesTitle}
            </h2>

            <div className="mt-8 space-y-4">
              {t.values.map((value) => (
                <div
                  key={value}
                  className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-4"
                >
                  <BadgeCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#d6b575]" />
                  <p className="text-sm leading-7 text-white/85 md:text-base">
                    {value}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-[32px] border border-black/5 bg-gradient-to-br from-[#f7efe0] via-white to-[#f4eee6] p-8 shadow-[0_20px_60px_rgba(0,0,0,0.04)] md:p-10">
            <p className="text-sm font-medium uppercase tracking-[0.22em] text-[#8b6a2d]">
              Contact
            </p>
            <h2 className="mt-4 text-3xl font-semibold tracking-tight text-neutral-950 md:text-4xl">
              {t.ctaTitle}
            </h2>
            <p className="mt-5 max-w-2xl text-base leading-8 text-neutral-600 md:text-lg">
              {t.ctaText}
            </p>

            <a
              href={`/${locale}/contact`}
              className="mt-8 inline-flex items-center gap-2 rounded-full bg-neutral-950 px-6 py-3 text-sm font-medium text-white transition-transform duration-300 hover:-translate-y-0.5"
            >
              {t.ctaButton}
              <ArrowRight className="h-4 w-4" />
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}