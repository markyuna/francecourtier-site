import type {Metadata} from "next";
import Image from "next/image";
import Link from "next/link";
import SimulatorBanner from "@/components/simulateur/SimulatorBanner";
import WordReveal from "@/components/home/WordReveal";
import {accents} from "@/lib/accents";
import {
  ArrowRight,
  BadgeCheck,
  Banknote,
  CircleDollarSign,
  FileCheck2,
  ShieldCheck,
  Sparkles,
  CheckCircle2,
  LucideIcon,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Rachat de crédit : regroupez vos prêts en une mensualité",
  description:
    "Regroupement de crédits immobiliers et à la consommation : une seule mensualité adaptée à votre budget, avec possibilité de trésorerie. Étude gratuite par France Courtier.",
  alternates: {canonical: "/rachat-credit"},
};

const benefits = [
  {
    title: "Analyse experte",
    description:
      "Une lecture précise de votre situation pour construire une solution cohérente.",
    icon: BadgeCheck,
  },
  {
    title: "Mensualité optimisée",
    description:
      "Nous recherchons un nouvel équilibre plus lisible et mieux adapté à votre budget.",
    icon: CircleDollarSign,
  },
  {
    title: "Traitement réactif",
    description:
      "Un accompagnement fluide pour faire avancer votre dossier sans lenteur inutile.",
    icon: Sparkles,
  },
  {
    title: "Suivi personnalisé",
    description:
      "Nous restons présents à chaque étape, de l’étude à la finalisation.",
    icon: FileCheck2,
  },
  {
    title: "Conseil transparent",
    description:
      "Chaque option est expliquée clairement pour vous aider à décider sereinement.",
    icon: ShieldCheck,
  },
] as const;

const treasuryUses = ["Travaux", "Études", "Véhicule", "Imprévus"] as const;

const keyPoints = [
  "Un seul crédit à rembourser",
  "Une mensualité plus lisible",
  "Un budget plus simple à gérer",
  "Une trésorerie complémentaire possible",
] as const;

const quickStats = [
  {label: "Objectif", value: "Rééquilibrer votre budget"},
  {label: "Approche", value: "Étude personnalisée"},
  {label: "Résultat", value: "Une gestion simplifiée"},
] as const;

const sectionIntro = {
  eyebrow: "Nos services",
  title: "Regroupement de crédit",
  description:
    "Rassemblez plusieurs prêts en un seul pour alléger vos mensualités et retrouver plus de clarté.",
  secondary:
    "Une solution utile pour simplifier votre budget et redonner de la respiration à votre situation financière.",
  heroCaption: "Accompagnement sur mesure",
  heroTitle: "Une solution pensée pour votre équilibre financier.",
};

const principle = {
  eyebrow: "Quel est le principe ?",
  title: "Une seule mensualité pour gagner en lisibilité.",
  description:
    "Le regroupement de crédits réunit vos dettes dans un prêt unique, ajusté à votre capacité de remboursement.",
  points: [
    "Une seule échéance à suivre",
    "Un taux unique et une gestion simplifiée",
    "Plus de visibilité sur votre budget",
  ],
};

const treasury = {
  eyebrow: "Trésorerie complémentaire",
  title: "Un regroupement peut aussi intégrer un nouveau besoin.",
  description:
    "Selon votre profil, une enveloppe complémentaire peut être ajoutée au nouveau prêt pour financer un projet ou absorber une dépense ponctuelle.",
};

const support = {
  eyebrow: "Notre accompagnement",
  title: "Des solutions adaptées à votre situation.",
  description:
    "Nous étudions votre dossier pour identifier la formule la plus cohérente, avec ou sans garantie, selon votre profil et vos objectifs.",
};

const finalBlock = {
  eyebrow: "À retenir",
  title: "Une solution utile, à étudier avec précision.",
  description:
    "Le regroupement de crédits doit être analysé avec rigueur. Notre rôle est d’évaluer votre dossier et de rechercher une solution claire, soutenable et cohérente.",
  aside:
    "Contactez-nous pour étudier votre situation et vérifier si cette solution est pertinente pour votre projet.",
};

function SectionBadge({
  icon: Icon,
  children,
}: {
  icon: LucideIcon;
  children: React.ReactNode;
}) {
  return (
    <div className="inline-flex items-center gap-2 rounded-full border border-amber-200/70 bg-white/80 px-4 py-2 text-sm font-medium text-amber-700 shadow-[0_12px_32px_rgba(0,0,0,0.04)] backdrop-blur">
      <Icon className="h-4 w-4" />
      <span>{children}</span>
    </div>
  );
}

export default function RachatCreditPage() {
  return (
    <main className="relative overflow-hidden bg-[#faf7f1] text-neutral-900">
      <div className="pointer-events-none absolute inset-0">
        <div className="animate-float-slow absolute right-[12%] top-[10%] h-72 w-72 rounded-full bg-rose-200/30 blur-3xl" />
        <div className="animate-float-slower absolute left-[8%] top-[55%] h-72 w-72 rounded-full bg-sky-200/25 blur-3xl" />
        <div className="absolute left-[-120px] top-[-40px] h-[360px] w-[360px] rounded-full bg-amber-200/30 blur-3xl animate-[floatSlow_14s_ease-in-out_infinite]" />
        <div className="absolute right-[-120px] top-[180px] h-[320px] w-[320px] rounded-full bg-orange-200/25 blur-3xl animate-[floatSlow_16s_ease-in-out_infinite_reverse]" />
        <div className="absolute bottom-[-120px] left-1/2 h-[340px] w-[340px] -translate-x-1/2 rounded-full bg-black/[0.03] blur-3xl" />
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-amber-300/80 to-transparent" />
      </div>

      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(245,158,11,0.16),transparent_28%),radial-gradient(circle_at_85%_18%,rgba(251,191,36,0.16),transparent_22%),linear-gradient(to_bottom,#fffdf8,white_48%,#faf6ef)]" />

        <div className="relative mx-auto grid max-w-7xl gap-14 px-6 py-20 md:px-8 lg:grid-cols-[1.02fr_0.98fr] lg:px-10 lg:py-24">
          <div className="flex flex-col justify-center">
            <div className="animate-[fadeUp_0.7s_ease-out]">
              <SectionBadge icon={Banknote}>{sectionIntro.eyebrow}</SectionBadge>
            </div>

            <h1 className="mt-6 max-w-3xl animate-[fadeUp_0.85s_ease-out] text-4xl font-semibold tracking-tight text-neutral-950 md:text-5xl lg:text-6xl lg:leading-[1.02]">
              <WordReveal text="Regroupement de" />{" "}
              <WordReveal text="crédit" className="text-gradient-animated" delay={0.2} />
            </h1>

            <p className="mt-6 max-w-2xl animate-[fadeUp_1s_ease-out] text-lg leading-8 text-neutral-600">
              {sectionIntro.description}
            </p>

            <p className="mt-4 max-w-2xl animate-[fadeUp_1.1s_ease-out] text-base leading-8 text-neutral-600">
              {sectionIntro.secondary}
            </p>

            <div className="mt-8 flex flex-wrap gap-3 animate-[fadeUp_1.18s_ease-out]">
              <Link
                href="/contact"
                className="group inline-flex items-center gap-2 btn-shine rounded-full bg-gradient-to-r from-neutral-950 via-neutral-800 to-amber-800 px-6 py-3.5 text-sm font-semibold text-white shadow-[0_18px_42px_rgba(0,0,0,0.14)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-neutral-800"
              >
                Plus d&apos;informations
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
              </Link>

              <a
                href="#principe"
                className="inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-white/85 px-6 py-3.5 text-sm font-medium text-neutral-700 shadow-[0_12px_30px_rgba(0,0,0,0.04)] backdrop-blur transition-all duration-300 hover:-translate-y-0.5 hover:border-neutral-300 hover:bg-white"
              >
                Comprendre le principe
              </a>
            </div>

            <div className="mt-10 grid gap-3 sm:grid-cols-2 animate-[fadeUp_1.28s_ease-out]">
              {keyPoints.map((point, index) => (
                <div
                  key={point}
                  className="group rounded-[1.5rem] border border-black/5 bg-white/88 px-4 py-4 text-sm text-neutral-700 shadow-[0_14px_36px_rgba(0,0,0,0.04)] backdrop-blur transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_18px_44px_rgba(0,0,0,0.06)]"
                  style={{animationDelay: `${index * 70}ms`}}
                >
                  <span className="inline-flex items-start gap-3">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-amber-500 transition-transform duration-300 group-hover:scale-110" />
                    <span>{point}</span>
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-10 grid gap-4 sm:grid-cols-3 animate-[fadeUp_1.36s_ease-out]">
              {quickStats.map((item) => (
                <div
                  key={item.label}
                  className="rounded-[1.6rem] border border-black/5 bg-white/82 p-4 shadow-[0_12px_30px_rgba(0,0,0,0.04)] backdrop-blur"
                >
                  <p className="text-sm text-neutral-500">{item.label}</p>
                  <p className="mt-1 font-medium leading-6 text-neutral-900">
                    {item.value}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="relative animate-[fadeScale_1s_ease-out]">
            <div className="absolute -left-8 top-8 hidden h-28 w-28 rounded-full bg-amber-200/50 blur-3xl md:block" />
            <div className="absolute -bottom-10 -right-4 hidden h-40 w-40 rounded-full bg-orange-200/50 blur-3xl md:block" />

            <div className="grid gap-5">
              <div className="relative overflow-hidden rounded-[2rem] shadow-[0_30px_80px_rgba(0,0,0,0.12)]">
                <div className="relative aspect-[4/3] w-full">
                  <Image
                    src="/images/rachat-credit/hero_image_07.png"
                    alt="Illustration regroupement de crédit"
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 42vw"
                    className="object-cover transition-transform duration-700 hover:scale-[1.03]"
                  />
                  <div className="absolute inset-0 bg-[linear-gradient(to_top,rgba(12,12,12,0.30),rgba(12,12,12,0.05),transparent)]" />
                  <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/75 to-transparent" />

                  <div className="absolute bottom-0 left-0 right-0 p-6 md:p-7">
                    <div className="max-w-sm rounded-[1.5rem] border border-white/15 bg-black/20 p-4 text-white shadow-[0_16px_40px_rgba(0,0,0,0.18)] backdrop-blur-md">
                      <p className="text-sm font-medium text-white/80">
                        {sectionIntro.heroCaption}
                      </p>
                      <p className="mt-2 text-xl font-semibold leading-tight md:text-2xl">
                        {sectionIntro.heroTitle}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-[1.05fr_0.95fr] sm:items-stretch">
                <div className="relative overflow-hidden rounded-[2rem] border border-black/5 bg-white/90 p-7 shadow-[0_18px_50px_rgba(0,0,0,0.06)] backdrop-blur transition-all duration-300 hover:-translate-y-1">
                  <div className="absolute right-0 top-0 h-24 w-24 rounded-full bg-amber-100/60 blur-2xl" />
                  <div className="relative">
                    <p className="text-sm font-medium text-amber-700">
                      Bénéficiez d&apos;un accompagnement précis
                    </p>

                    <p className="mt-4 text-sm leading-8 text-neutral-600">
                      Nous étudions votre dossier et consultons nos partenaires
                      pour rechercher des conditions plus adaptées à votre
                      équilibre financier.
                    </p>
                  </div>
                </div>

                <div className="relative overflow-hidden rounded-[2rem] shadow-[0_18px_50px_rgba(0,0,0,0.08)]">
                  <div className="relative aspect-[4/3] h-full min-h-[220px] w-full sm:aspect-auto">
                    <Image
                      src="/images/rachat-credit/hero_inner_03.png"
                      alt="Accompagnement financement"
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 22vw"
                      className="object-cover transition-transform duration-700 hover:scale-[1.03]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/15 via-transparent to-transparent" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section
        id="principe"
        className="relative mx-auto max-w-7xl px-6 py-18 md:px-8 lg:px-10"
      >
        <div className="grid gap-10 lg:grid-cols-[0.94fr_1.06fr]">
          <div className="animate-[fadeUp_0.8s_ease-out]">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-amber-600">
              {principle.eyebrow}
            </p>
            <h2 className="mt-4 text-3xl font-semibold tracking-tight text-neutral-950 md:text-4xl">
              {principle.title}
            </h2>
            <p className="mt-5 max-w-xl text-base leading-8 text-neutral-600">
              {principle.description}
            </p>
          </div>

          <div className="relative overflow-hidden rounded-[2rem] border border-black/5 bg-gradient-to-br from-white to-amber-50/60 p-8 shadow-[0_20px_60px_rgba(0,0,0,0.05)]">
            <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-amber-300/70 to-transparent" />
            <div className="space-y-5 text-neutral-700">
              {principle.points.map((point, index) => (
                <div
                  key={point}
                  className="flex items-start gap-3 rounded-[1.3rem] border border-black/5 bg-white/75 px-4 py-4 shadow-[0_10px_24px_rgba(0,0,0,0.03)] backdrop-blur"
                  style={{animation: `fadeUp 0.7s ease-out ${index * 0.08}s both`}}
                >
                  <span className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-amber-500" />
                  <p className="leading-7">{point}</p>
                </div>
              ))}

              <p className="pt-2 leading-8 text-neutral-600">
                Dans certains cas, le nouveau prêt peut aussi intégrer une
                trésorerie complémentaire pour un projet ou un imprévu.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-8 md:px-8 lg:px-10">
        <div className="relative overflow-hidden rounded-[2.1rem] border border-white/10 bg-neutral-950 px-8 py-10 text-white shadow-[0_28px_90px_rgba(0,0,0,0.18)] md:px-10">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(245,158,11,0.18),transparent_24%),radial-gradient(circle_at_bottom_left,rgba(255,255,255,0.04),transparent_24%)]" />
          <div className="relative grid gap-10 lg:grid-cols-[1fr_0.9fr]">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-amber-300">
                {treasury.eyebrow}
              </p>
              <h3 className="mt-4 text-3xl font-semibold tracking-tight md:text-4xl">
                {treasury.title}
              </h3>
              <p className="mt-5 max-w-2xl text-base leading-8 text-white/75">
                {treasury.description}
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {treasuryUses.map((item, index) => (
                <div
                  key={item}
                  className="rounded-[1.3rem] border border-white/10 bg-white/5 px-5 py-5 text-sm font-medium text-white/90 backdrop-blur transition-all duration-300 hover:-translate-y-1 hover:bg-white/10"
                  style={{animation: `fadeUp 0.75s ease-out ${index * 0.08}s both`}}
                >
                  {item}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-18 md:px-8 lg:px-10">
        <div className="max-w-3xl">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-amber-600">
            {support.eyebrow}
          </p>
          <h2 className="mt-4 text-3xl font-semibold tracking-tight text-neutral-950 md:text-4xl">
            {support.title}
          </h2>
          <p className="mt-5 text-base leading-8 text-neutral-600">
            {support.description}
          </p>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {benefits.map((item, index) => {
            const Icon = item.icon;

            return (
              <article
                key={item.title}
                className="group relative overflow-hidden rounded-[1.8rem] border border-black/5 bg-white p-6 shadow-[0_14px_50px_rgba(0,0,0,0.05)] transition-all duration-300 hover:-translate-y-1.5 hover:border-amber-200/40 hover:shadow-[0_22px_70px_rgba(0,0,0,0.08)]"
                style={{animation: `fadeUp 0.75s ease-out ${index * 0.08}s both`}}
              >
                <div className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${accents[index % accents.length]}`} />

                <div className={`inline-flex rounded-2xl bg-gradient-to-br ${accents[index % accents.length]} p-3 text-white shadow-lg transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3`}>
                  <Icon className="h-5 w-5" />
                </div>

                <h3 className="mt-5 text-xl font-semibold text-neutral-950">
                  {item.title}
                </h3>

                <p className="mt-3 text-sm leading-7 text-neutral-600">
                  {item.description}
                </p>
              </article>
            );
          })}
        </div>
      </section>

      <SimulatorBanner kind="rachat" />

      <section className="mx-auto max-w-7xl px-6 pb-24 md:px-8 lg:px-10">
        <div className="relative overflow-hidden rounded-[2.1rem] border border-amber-100 bg-gradient-to-br from-amber-50 via-white to-orange-50 p-8 shadow-[0_20px_70px_rgba(245,158,11,0.08)] md:p-10">
          <div className="absolute right-0 top-0 h-32 w-32 rounded-full bg-amber-200/35 blur-3xl" />
          <div className="relative grid gap-8 lg:grid-cols-[1fr_0.9fr] lg:items-center">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-amber-700">
                {finalBlock.eyebrow}
              </p>
              <h2 className="mt-4 text-3xl font-semibold tracking-tight text-neutral-950 md:text-4xl">
                {finalBlock.title}
              </h2>
              <p className="mt-5 text-base leading-8 text-neutral-600">
                {finalBlock.description}
              </p>
            </div>

            <div className="rounded-[1.8rem] border border-black/5 bg-white p-6 shadow-[0_14px_50px_rgba(0,0,0,0.05)]">
              <p className="text-sm leading-7 text-neutral-600">
                {finalBlock.aside}
              </p>

              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  href="/devis"
                  className="group inline-flex items-center gap-2 rounded-full bg-amber-500 px-6 py-3 text-sm font-medium text-white transition-all duration-300 hover:-translate-y-0.5 hover:bg-amber-600"
                >
                  Demander une étude
                  <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
                </Link>

                <Link
                  href="/pret-immobilier"
                  className="inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-white px-6 py-3 text-sm font-medium text-neutral-700 transition-all duration-300 hover:-translate-y-0.5 hover:bg-neutral-50"
                >
                  Voir nos services
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <style>{`
        @keyframes fadeUp {
          from {
            opacity: 0;
            transform: translateY(28px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes fadeScale {
          from {
            opacity: 0;
            transform: translateY(24px) scale(0.985);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        @keyframes floatSlow {
          0%,
          100% {
            transform: translate3d(0, 0, 0);
          }
          50% {
            transform: translate3d(0, 18px, 0);
          }
        }
      `}</style>
    </main>
  );
}