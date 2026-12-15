import type {Metadata} from "next";
import Image from "next/image";
import {
  ArrowRight,
  BadgeCheck,
  Banknote,
  CheckCircle2,
  FileCheck2,
  HeartHandshake,
  ShieldCheck,
  Sparkles,
  Zap,
} from "lucide-react";

import Link from "next/link";
import SimulatorBanner from "@/components/simulateur/SimulatorBanner";

import Container from "@/components/layout/Container";
import WordReveal from "@/components/home/WordReveal";
import {accents} from "@/lib/accents";

export const metadata: Metadata = {
  title: "Assurance emprunteur : réduisez le coût de votre prêt",
  description:
    "Délégation d’assurance et changement à tout moment avec la loi Lemoine : France Courtier compare les contrats aux garanties équivalentes pour réduire le coût de votre crédit.",
  alternates: {canonical: "/assurance-emprunteur"},
};

const advantages = [
  {
    title: "Expertise dédiée",
    description:
      "Nous analysons votre contrat actuel, votre profil et les exigences de la banque pour identifier une solution plus avantageuse, sans compromis sur la qualité des garanties.",
    icon: BadgeCheck,
  },
  {
    title: "Conditions optimisées",
    description:
      "Grâce à notre réseau de partenaires, nous recherchons des conditions plus compétitives afin de réduire le coût global de votre assurance emprunteur.",
    icon: Banknote,
  },
  {
    title: "Traitement fluide",
    description:
      "Nos équipes vous accompagnent avec méthode et réactivité pour simplifier les démarches et accélérer la mise en place de votre nouveau contrat.",
    icon: FileCheck2,
  },
  {
    title: "Accompagnement sur mesure",
    description:
      "Vous bénéficiez d’un suivi clair, humain et personnalisé à chaque étape, de l’étude de votre dossier jusqu’à la finalisation.",
    icon: HeartHandshake,
  },
];

const guarantees = [
  "Analyse complète de votre contrat actuel",
  "Étude personnalisée selon votre profil emprunteur",
  "Comparaison de solutions avec garanties équivalentes",
  "Accompagnement clair et transparent à chaque étape",
];

const metrics = [
  {
    label: "Objectif",
    value: "Réduire le coût global de l’assurance",
  },
  {
    label: "Méthode",
    value: "Comparaison sur mesure de solutions adaptées",
  },
  {
    label: "Approche",
    value: "Conseil humain, transparent et réactif",
  },
];

export default function AssuranceEmprunteurPage() {
  return (
    <main className="relative overflow-hidden bg-[linear-gradient(180deg,#fffdf9_0%,#fdf8f1_18%,#ffffff_52%,#fffaf5_100%)] text-neutral-950">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="animate-float-slow absolute right-[12%] top-[10%] h-72 w-72 rounded-full bg-sky-200/30 blur-3xl" />
        <div className="animate-float-slower absolute left-[8%] top-[55%] h-72 w-72 rounded-full bg-emerald-200/25 blur-3xl" />
        <div className="absolute left-[-8%] top-[-2%] h-72 w-72 rounded-full bg-orange-200/25 blur-3xl md:h-[28rem] md:w-[28rem]" />
        <div className="absolute right-[-10%] top-[10%] h-72 w-72 rounded-full bg-amber-200/30 blur-3xl md:h-[32rem] md:w-[32rem]" />
        <div className="absolute bottom-[-10%] left-[18%] h-72 w-72 rounded-full bg-rose-100/30 blur-3xl md:h-[26rem] md:w-[26rem]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_10%,rgba(255,255,255,0.9),transparent_34%)]" />
      </div>

      <section className="relative py-16 md:py-24 xl:py-28">
        <Container>
          <div className="grid items-start gap-12 lg:grid-cols-[1.02fr_0.98fr] lg:gap-14 xl:gap-20">
            <div className="relative">
              <div className="inline-flex animate-[fadeIn_.6s_ease-out] items-center gap-2 rounded-full border border-orange-200/70 bg-white/85 px-4 py-2 text-sm font-medium text-orange-700 shadow-[0_14px_40px_rgba(251,146,60,0.10)] backdrop-blur-xl">
                <Sparkles className="h-4 w-4" />
                Assurance emprunteur
              </div>

              <h1 className="mt-6 max-w-4xl animate-[fadeUp_.7s_ease-out] text-4xl font-semibold leading-[0.98] tracking-[-0.045em] text-neutral-950 md:text-5xl xl:text-[4.5rem]">
                <WordReveal text="Protégez votre prêt avec une approche" />{" "}
                <WordReveal
                  text="plus élégante, plus claire et mieux optimisée."
                  className="text-gradient-animated"
                  delay={0.3}
                />
              </h1>

              <p className="mt-6 max-w-2xl animate-[fadeUp_.8s_ease-out] text-base leading-8 text-neutral-600 md:text-lg">
                L’assurance emprunteur est essentielle pour sécuriser votre crédit
                immobilier en cas d’incapacité, d’invalidité ou de décès. Elle peut
                toutefois représenter une part importante du coût total du prêt.
                Chez France Courtier, nous vous aidons à rechercher une solution
                plus compétitive, avec un accompagnement précis et des garanties
                adaptées.
              </p>

              <div className="mt-8 flex animate-[fadeUp_.9s_ease-out] flex-col gap-3 sm:flex-row">
                <Link
                  href="/devis"
                  className="group inline-flex items-center justify-center gap-2 btn-shine rounded-full bg-gradient-to-r from-neutral-950 via-neutral-800 to-amber-800 px-6 py-3.5 text-sm font-semibold text-white shadow-[0_18px_45px_rgba(10,10,10,0.18)] transition duration-300 hover:-translate-y-0.5 hover:bg-neutral-800"
                >
                  Demander une étude
                  <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
                </Link>

                <Link
                  href="/rachat-credit"
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-neutral-200 bg-white/85 px-6 py-3.5 text-sm font-medium text-neutral-800 shadow-[0_10px_30px_rgba(15,23,42,0.04)] backdrop-blur-xl transition duration-300 hover:-translate-y-0.5 hover:border-orange-200 hover:bg-white"
                >
                  Découvrir nos solutions
                </Link>
              </div>

              <div className="mt-8 grid animate-[fadeUp_1s_ease-out] gap-3 sm:grid-cols-3">
                {metrics.map((item) => (
                  <div
                    key={item.label}
                    className="rounded-[1.35rem] border border-white/70 bg-white/72 p-4 shadow-[0_12px_35px_rgba(15,23,42,0.05)] backdrop-blur-xl transition duration-300 hover:-translate-y-1 hover:shadow-[0_18px_45px_rgba(15,23,42,0.08)]"
                  >
                    <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-neutral-400">
                      {item.label}
                    </p>
                    <p className="mt-2 text-sm font-medium leading-6 text-neutral-900">
                      {item.value}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative animate-[fadeLeft_.95s_ease-out] lg:pt-2">
              <div className="absolute -left-8 top-12 hidden h-24 w-24 rounded-full bg-orange-200/35 blur-2xl md:block" />
              <div className="absolute -right-8 bottom-10 hidden h-32 w-32 rounded-full bg-amber-200/35 blur-2xl md:block" />

              <div className="relative">
                <div className="relative overflow-hidden rounded-[2.1rem] border border-white/80 bg-white shadow-[0_30px_90px_rgba(15,23,42,0.12)]">
                  <div className="relative h-[420px] w-full md:h-[560px]">
                    <Image
                      src="/images/rachat-credit/assuranceimmobilier.png"
                      alt="Assurance emprunteur"
                      fill
                      priority
                      quality={100}
                      sizes="(max-width: 768px) 100vw, (max-width: 1280px) 46vw, 620px"
                      className="object-cover object-center [image-rendering:-webkit-optimize-contrast]"
                    />

                    <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(10,10,10,0.04)_0%,rgba(10,10,10,0.10)_100%)]" />
                    <div className="absolute inset-0 ring-1 ring-inset ring-white/20" />

                    <div className="absolute left-4 right-4 top-4 z-20 flex flex-wrap items-start justify-between gap-3">
                      
                    </div>
                  </div>
                </div>

                <div className="relative z-20 mx-3 -mt-8 sm:mx-6 md:mx-8 md:-mt-12">
                  <div className="rounded-[1.75rem] border border-white/75 bg-white/92 p-5 text-neutral-900 shadow-[0_22px_60px_rgba(15,23,42,0.14)] backdrop-blur-xl md:p-6">
                    <p className="text-xs font-medium uppercase tracking-[0.22em] text-neutral-400">
                      France Courtier
                    </p>

                    <p className="mt-2 text-lg font-semibold leading-snug md:text-[1.45rem]">
                      Une assurance emprunteur repensée avec plus de clarté,
                      d’équilibre et de maîtrise budgétaire.
                    </p>

                    <div className="mt-5 flex items-start gap-3 rounded-[1.35rem] border border-orange-100 bg-orange-50/80 p-4">
                      <div className="rounded-xl bg-white p-2 text-orange-500 shadow-sm ring-1 ring-orange-100">
                        <ShieldCheck className="h-4 w-4" />
                      </div>

                      <div>
                        <p className="text-sm font-semibold text-neutral-950">
                          Garanties conservées
                        </p>
                        <p className="mt-1 text-sm leading-6 text-neutral-600">
                          Des solutions adaptées avec un niveau de protection
                          cohérent avec votre contrat initial.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="absolute -left-4 top-10 z-30 hidden rounded-[1.4rem] border border-white/80 bg-white/95 px-5 py-4 shadow-[0_18px_45px_rgba(15,23,42,0.10)] backdrop-blur-xl lg:block">
                  <p className="text-[11px] uppercase tracking-[0.18em] text-neutral-500">
                    Conseil
                  </p>
                  <p className="mt-1.5 text-sm font-semibold text-neutral-900">
                    Lisible & rassurant
                  </p>
                </div>
              </div>
            </div>
          </div>
        </Container>
      </section>

      <section className="relative pb-10 md:pb-16">
        <Container>
          <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
            <div className="rounded-[2rem] border border-black/5 bg-white/82 p-7 shadow-[0_20px_60px_rgba(15,23,42,0.06)] backdrop-blur-xl md:p-8">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-orange-500">
                Plus d’informations
              </p>

              <h2 className="mt-4 text-2xl font-semibold tracking-[-0.03em] text-neutral-950 md:text-3xl">
                Une démarche pensée pour alléger le coût de votre crédit.
              </h2>

              <p className="mt-5 text-base leading-8 text-neutral-600">
                Le rachat d’assurance emprunteur consiste à remplacer votre contrat
                actuel par une offre plus compétitive, tout en conservant un niveau
                de garanties compatible avec les exigences de votre établissement
                prêteur. Cette démarche peut vous permettre d’optimiser vos
                mensualités et d’améliorer l’équilibre financier global de votre
                projet.
              </p>

              <p className="mt-4 text-base leading-8 text-neutral-600">
                Nous travaillons avec les principales compagnies d’assurance en
                France afin de vous proposer une étude précise, adaptée à votre
                situation personnelle, à votre profil et à la nature de votre prêt.
              </p>

              <div className="mt-6 rounded-[1.6rem] border border-orange-100 bg-orange-50/70 p-5">
                <div className="flex items-start gap-3">
                  <div className="rounded-xl bg-white p-2 text-orange-500 shadow-sm">
                    <Zap className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-neutral-900">
                      Une lecture claire des options
                    </p>
                    <p className="mt-1 text-sm leading-6 text-neutral-600">
                      Nous mettons en perspective le coût, les garanties et la
                      cohérence globale de la solution recommandée.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="overflow-hidden rounded-[2rem] border border-black/5 bg-white/76 shadow-[0_20px_60px_rgba(15,23,42,0.06)] backdrop-blur-xl">
              <div className="grid h-full md:grid-cols-[0.92fr_1.08fr]">
                <div className="relative min-h-[320px]">
                  <Image
                    src="/images/rachat-credit/pretimmobilier.png"
                    alt="Prêt immobilier"
                    fill
                    quality={100}
                    sizes="(max-width: 768px) 100vw, 40vw"
                    className="object-cover [image-rendering:-webkit-optimize-contrast]"
                  />
                  <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(255,255,255,0.03)_0%,rgba(10,10,10,0.12)_100%)]" />
                </div>

                <div className="p-7 md:p-8">
                  <p className="text-xs font-semibold uppercase tracking-[0.22em] text-neutral-400">
                    Ce que nous mettons en place
                  </p>

                  <div className="mt-5 space-y-4">
                    {guarantees.map((item, index) => (
                      <div
                        key={item}
                        className="group flex items-start gap-3 rounded-2xl border border-neutral-100 bg-white/85 p-4 transition duration-300 hover:-translate-y-0.5 hover:border-orange-100 hover:shadow-[0_14px_35px_rgba(15,23,42,0.06)]"
                        style={{
                          animation: `fadeUp ${0.55 + index * 0.08}s ease-out`,
                        }}
                      >
                        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-orange-500 transition-transform duration-300 group-hover:scale-110" />
                        <p className="text-sm leading-6 text-neutral-700">{item}</p>
                      </div>
                    ))}
                  </div>

                  <div className="mt-6 rounded-[1.6rem] bg-neutral-950 p-5 text-white shadow-[0_18px_40px_rgba(10,10,10,0.16)]">
                    <p className="text-sm font-medium text-white/70">
                      Bénéficiez d’un accompagnement précis
                    </p>
                    <p className="mt-2 text-base leading-7 text-white">
                      N’hésitez pas à nous contacter pour en savoir plus sur nos
                      solutions liées à l’assurance emprunteur et à l’optimisation
                      de votre financement immobilier.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Container>
      </section>

      <section className="relative py-14 md:py-20">
        <Container>
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-orange-500">
              Les avantages de faire appel à France Courtier
            </p>

            <h2 className="mt-4 text-3xl font-semibold tracking-[-0.04em] text-neutral-950 md:text-4xl">
              Une expertise rassurante, pensée pour vous faire gagner en sérénité.
            </h2>

            <p className="mt-5 text-base leading-8 text-neutral-600 md:text-lg">
              Nous privilégions une approche claire, personnalisée et efficace,
              afin de vous orienter vers une solution adaptée à vos besoins réels.
            </p>
          </div>

          <div className="mt-12 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
            {advantages.map((item, index) => (
              <div
                key={item.title}
                className="group relative overflow-hidden rounded-[1.8rem] border border-black/5 bg-white/82 p-6 shadow-[0_18px_50px_rgba(15,23,42,0.06)] backdrop-blur-xl transition duration-300 hover:-translate-y-1.5 hover:shadow-[0_28px_75px_rgba(15,23,42,0.10)]"
                style={{
                  animation: `fadeUp ${0.6 + index * 0.08}s ease-out`,
                }}
              >
                <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-orange-400 via-amber-400 to-orange-300 opacity-90" />
                <div className="absolute -right-10 -top-10 h-28 w-28 rounded-full bg-orange-100/40 blur-2xl transition duration-500 group-hover:scale-125" />

                <div className={`relative inline-flex rounded-2xl bg-gradient-to-br ${accents[index % accents.length]} p-3 text-white shadow-lg transition duration-300 group-hover:rotate-6 group-hover:scale-110`}>
                  <item.icon className="h-5 w-5" />
                </div>

                <h3 className="mt-5 text-lg font-semibold text-neutral-950">
                  {item.title}
                </h3>
                <p className="mt-3 text-sm leading-7 text-neutral-600">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      <SimulatorBanner kind="assurance" />

      <section className="relative pb-20 pt-4 md:pb-24">
        <Container>
          <div className="relative overflow-hidden rounded-[2.25rem] border border-neutral-200/70 bg-neutral-950 px-6 py-10 text-white shadow-[0_30px_90px_rgba(15,23,42,0.18)] md:px-10 md:py-14">
            <div className="absolute left-[-10%] top-[-20%] h-56 w-56 rounded-full bg-orange-500/20 blur-3xl" />
            <div className="absolute bottom-[-20%] right-[-8%] h-64 w-64 rounded-full bg-amber-400/15 blur-3xl" />
            <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(255,255,255,0.02),transparent_32%,transparent_68%,rgba(249,115,22,0.08))]" />

            <div className="relative mx-auto max-w-3xl text-center">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-orange-300">
                Transparence & accompagnement
              </p>

              <h2 className="mt-4 text-3xl font-semibold tracking-[-0.04em] md:text-4xl">
                Une relation fondée sur la clarté, la confiance et la précision.
              </h2>

              <p className="mt-5 text-base leading-8 text-white/75 md:text-lg">
                Chez France Courtier, nous vous expliquons de manière lisible les
                options qui s’offrent à vous, les conditions proposées et les
                points essentiels à comparer. Notre rôle est de vous conseiller
                avec honnêteté, pour vous aider à prendre une décision éclairée.
              </p>

              <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                <Link
                  href="/contact"
                  className="group inline-flex items-center justify-center gap-2 rounded-full bg-white px-6 py-3.5 text-sm font-medium text-neutral-950 transition duration-300 hover:-translate-y-0.5 hover:bg-orange-50"
                >
                  Nous contacter
                  <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
                </Link>

                <Link
                  href="/rachat-credit"
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-white/15 bg-white/5 px-6 py-3.5 text-sm font-medium text-white backdrop-blur transition duration-300 hover:-translate-y-0.5 hover:bg-white/10"
                >
                  Explorer nos services
                </Link>
              </div>
            </div>
          </div>
        </Container>
      </section>

      <style>{`
        @keyframes fadeUp {
          from {
            opacity: 0;
            transform: translateY(22px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes fadeLeft {
          from {
            opacity: 0;
            transform: translateX(28px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }

        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: scale(0.98);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }
      `}</style>
    </main>
  );
}