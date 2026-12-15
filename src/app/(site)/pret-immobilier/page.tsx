import type {Metadata} from "next";
import Image from "next/image";
import Link from "next/link";
import SimulatorBanner from "@/components/simulateur/SimulatorBanner";
import {
  ArrowRight,
  BadgeCheck,
  Banknote,
  Clock3,
  FileText,
  Handshake,
  ShieldCheck,
  TrendingDown,
} from "lucide-react";

import Container from "@/components/layout/Container";
import WordReveal from "@/components/home/WordReveal";
import {accents} from "@/lib/accents";

export const metadata: Metadata = {
  title: "Prêt immobilier : un courtier pour négocier votre financement",
  description:
    "Achat de résidence principale, investissement locatif, primo-accession : France Courtier étudie votre capacité d’emprunt et négocie votre prêt immobilier auprès des banques.",
  alternates: {canonical: "/pret-immobilier"},
};

const advantages = [
  {
    title: "Expertise ciblée",
    description:
      "Une lecture précise de votre profil pour construire un financement cohérent.",
    icon: BadgeCheck,
  },
  {
    title: "Conditions optimisées",
    description:
      "Nous négocions des conditions compétitives et durables avec nos partenaires.",
    icon: TrendingDown,
  },
  {
    title: "Traitement réactif",
    description:
      "Un accompagnement fluide pour faire avancer votre projet sans délai inutile.",
    icon: Clock3,
  },
  {
    title: "Suivi sur mesure",
    description:
      "Des conseils clairs et un suivi présent jusqu’à la signature finale.",
    icon: Handshake,
  },
];

const steps = [
  {
    title: "Étude du projet",
    description:
      "Nous analysons votre situation, vos objectifs et votre capacité d’emprunt.",
    icon: FileText,
  },
  {
    title: "Recherche de l’offre",
    description:
      "Nous consultons nos partenaires pour identifier la solution la plus adaptée.",
    icon: Banknote,
  },
  {
    title: "Finalisation",
    description:
      "Nous vous guidons dans le montage, le dossier et les garanties retenues.",
    icon: ShieldCheck,
  },
];

const focusPoints = [
  "Une mensualité cohérente avec votre budget",
  "Des conditions lisibles et sécurisées",
  "Un suivi fiable jusqu’à la validation",
];

const quickStats = [
  {
    label: "Expertise",
    value: "Financement immobilier",
  },
  {
    label: "Approche",
    value: "Conseil personnalisé",
  },
  {
    label: "Objectif",
    value: "Conditions optimisées",
  },
];

export default function PretImmobilierPage() {
  return (
    <main className="relative overflow-hidden bg-[#f8f5ef] text-neutral-900">
      <div className="pointer-events-none absolute inset-0">
        <div className="animate-float-slow absolute right-[12%] top-[10%] h-72 w-72 rounded-full bg-rose-200/30 blur-3xl" />
        <div className="animate-float-slower absolute left-[8%] top-[55%] h-72 w-72 rounded-full bg-sky-200/25 blur-3xl" />
        <div className="absolute left-[-80px] top-[-40px] h-[360px] w-[360px] rounded-full bg-[#d9b374]/14 blur-3xl animate-[floatSlow_12s_ease-in-out_infinite]" />
        <div className="absolute right-[-80px] top-[120px] h-[340px] w-[340px] rounded-full bg-[#f0d9b0]/24 blur-3xl animate-[floatSlow_14s_ease-in-out_infinite_reverse]" />
        <div className="absolute bottom-[-120px] left-1/2 h-[360px] w-[360px] -translate-x-1/2 rounded-full bg-black/[0.03] blur-3xl" />
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#c9a961]/55 to-transparent" />
      </div>

      <section className="relative py-16 md:py-24">
        <Container>
          <div className="grid items-center gap-12 lg:grid-cols-[1.02fr_0.98fr] lg:gap-16">
            <div className="max-w-2xl">
              <div className="animate-[fadeUp_0.75s_ease-out]">
                <p className="inline-flex rounded-full border border-[#d8b170]/35 bg-white/80 px-4 py-2 text-sm font-medium uppercase tracking-[0.14em] text-[#a56a1f] shadow-[0_12px_30px_rgba(0,0,0,0.04)] backdrop-blur">
                  Nos services
                </p>
              </div>

              <h1 className="mt-6 text-4xl font-semibold tracking-tight text-neutral-950 md:text-5xl lg:text-6xl">
                <WordReveal text="Prêt" />{" "}
                <WordReveal text="immobilier" className="text-gradient-animated" delay={0.15} />
              </h1>

              <p className="mt-6 max-w-xl animate-[fadeUp_1.05s_ease-out] text-lg leading-8 text-neutral-600">
                Nous vous aidons à structurer un financement clair, compétitif
                et adapté à votre projet immobilier.
              </p>

              <div className="mt-8 flex flex-col gap-4 sm:flex-row animate-[fadeUp_1.15s_ease-out]">
                <Link
                  href="/contact"
                  className="group inline-flex items-center justify-center gap-2 btn-shine rounded-full bg-gradient-to-r from-neutral-950 via-neutral-800 to-amber-800 px-6 py-3.5 text-sm font-semibold text-white shadow-[0_16px_40px_rgba(17,17,17,0.18)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-neutral-800 hover:shadow-[0_20px_46px_rgba(17,17,17,0.22)]"
                >
                  Plus d&apos;informations
                  <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
                </Link>

                <a
                  href="#accompagnement"
                  className="inline-flex items-center justify-center rounded-full border border-black/10 bg-white/80 px-6 py-3.5 text-sm font-medium text-neutral-700 shadow-[0_10px_30px_rgba(0,0,0,0.03)] backdrop-blur transition-all duration-300 hover:-translate-y-0.5 hover:border-black/15 hover:bg-white"
                >
                  Découvrir l’accompagnement
                </a>
              </div>

              <div className="mt-10 grid gap-4 sm:grid-cols-3 animate-[fadeUp_1.25s_ease-out]">
                {quickStats.map((item, index) => (
                  <div
                    key={item.label}
                    className="group rounded-[1.6rem] border border-black/5 bg-white/78 p-4 shadow-[0_14px_40px_rgba(0,0,0,0.04)] backdrop-blur transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_18px_48px_rgba(0,0,0,0.06)]"
                    style={{animationDelay: `${index * 80}ms`}}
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
              <div className="absolute -inset-6 rounded-[2.5rem] bg-[radial-gradient(circle_at_30%_20%,rgba(201,169,97,0.24),transparent_36%),radial-gradient(circle_at_80%_30%,rgba(0,0,0,0.06),transparent_30%)] blur-2xl" />

              <div className="relative overflow-hidden rounded-[2.5rem] shadow-[0_35px_90px_rgba(0,0,0,0.16)]">
                <div className="relative aspect-[4/5]">
                  <Image
                    src="/images/pret/pret01.png"
                    alt="Prêt immobilier"
                    fill
                    className="object-cover transition-transform duration-700 hover:scale-[1.03]"
                    unoptimized
                    sizes="(max-width: 1024px) 100vw, 46vw"
                  />
                  <div className="absolute inset-0 bg-[linear-gradient(to_top,rgba(14,14,14,0.50),rgba(14,14,14,0.12),transparent)]" />
                  <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/70 to-transparent" />

                  <div className="absolute bottom-0 left-0 right-0 p-6 md:p-8">
                    <div className="max-w-md rounded-[1.6rem] border border-white/15 bg-black/18 p-4 text-white shadow-[0_18px_40px_rgba(0,0,0,0.18)] backdrop-blur-md">
                      <p className="text-sm font-medium text-white/80">
                        Accompagnement sur mesure
                      </p>
                      <p className="mt-2 text-xl font-semibold leading-tight md:text-2xl">
                        Un financement pensé pour votre projet et votre profil.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Container>
      </section>

      <section id="accompagnement" className="relative pb-12 md:pb-20">
        <Container>
          <div className="grid gap-6 lg:grid-cols-[1.02fr_0.98fr]">
            <div className="relative overflow-hidden rounded-[2.2rem] border border-black/5 bg-white/82 p-7 shadow-[0_18px_50px_rgba(0,0,0,0.05)] backdrop-blur md:p-10">
              <div className="absolute right-0 top-0 h-32 w-32 rounded-full bg-[#d9b374]/10 blur-2xl" />
              <div className="relative">
                <p className="text-sm font-medium uppercase tracking-[0.18em] text-[#a56a1f]">
                  Un accompagnement précis
                </p>

                <h2 className="mt-4 text-3xl font-semibold tracking-tight text-neutral-950 md:text-4xl">
                  Une lecture claire de votre financement
                </h2>

                <div className="mt-6 space-y-4 text-base leading-8 text-neutral-600">
                  <p>
                    Nous vous aidons à comparer les options, à comprendre les
                    conditions proposées et à avancer avec plus de visibilité.
                  </p>
                  <p>
                    Taux, garanties, structure du dossier : chaque choix est
                    expliqué avec clarté pour sécuriser votre décision.
                  </p>
                </div>

                <div className="mt-8 grid gap-4 sm:grid-cols-2">
                  <div className="rounded-[1.5rem] border border-black/5 bg-[#faf7f2] p-5">
                    <p className="text-sm text-neutral-500">Conseil</p>
                    <p className="mt-2 font-medium leading-6 text-neutral-900">
                      Un regard précis sur votre capacité d’emprunt
                    </p>
                  </div>
                  <div className="rounded-[1.5rem] border border-black/5 bg-[#faf7f2] p-5">
                    <p className="text-sm text-neutral-500">Objectif</p>
                    <p className="mt-2 font-medium leading-6 text-neutral-900">
                      Une solution lisible, fiable et adaptée
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="group relative overflow-hidden rounded-[2.2rem] bg-[#111111] text-white shadow-[0_24px_70px_rgba(0,0,0,0.18)]">
              <div className="absolute inset-0">
                <Image
                  src="/images/rachat-credit/hero_image_07.png"
                  alt="Accompagnement prêt immobilier"
                  fill
                  className="object-cover opacity-72 transition-transform duration-700 group-hover:scale-[1.04]"
                  unoptimized
                  sizes="(max-width: 1024px) 100vw, 46vw"
                />
                <div className="absolute inset-0 bg-[linear-gradient(to_top,rgba(10,10,10,0.92),rgba(10,10,10,0.56),rgba(10,10,10,0.18))]" />
              </div>

              <div className="relative flex min-h-[100%] flex-col justify-end p-7 md:p-8">
                <p className="text-sm font-medium uppercase tracking-[0.18em] text-[#e4bf7d]">
                  Ce que nous recherchons pour vous
                </p>

                <h3 className="mt-4 text-2xl font-semibold">
                  Un financement aligné avec votre réalité
                </h3>

                <ul className="mt-6 space-y-3 text-sm leading-7 text-white/82">
                  {focusPoints.map((item) => (
                    <li key={item} className="flex gap-3">
                      <span className="mt-2 h-2 w-2 rounded-full bg-[#e4bf7d]" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </Container>
      </section>

      <section className="relative py-12 md:py-20">
        <Container>
          <div className="max-w-3xl">
            <p className="text-sm font-medium uppercase tracking-[0.18em] text-[#a56a1f]">
              Les avantages France Courtier
            </p>
            <h2 className="mt-4 text-3xl font-semibold tracking-tight text-neutral-950 md:text-4xl">
              Une expertise concrète au service de votre achat
            </h2>
            <p className="mt-4 max-w-2xl text-base leading-8 text-neutral-600">
              Une approche sérieuse, lisible et orientée résultat pour vous
              faire gagner du temps et mieux négocier.
            </p>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
            {advantages.map(({title, description, icon: Icon}, index) => (
              <article
                key={title}
                className="group relative overflow-hidden rounded-[1.9rem] border border-black/5 bg-white/85 p-6 shadow-[0_16px_40px_rgba(0,0,0,0.04)] transition-all duration-300 hover:-translate-y-1.5 hover:border-[#d8b170]/20 hover:shadow-[0_24px_56px_rgba(0,0,0,0.07)]"
                style={{animation: `fadeUp 0.7s ease-out ${index * 0.08}s both`}}
              >
                <div className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${accents[index % accents.length]}`} />
                <div className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${accents[index % accents.length]} text-white shadow-lg transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3`}>
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-5 text-xl font-semibold text-neutral-950">
                  {title}
                </h3>
                <p className="mt-3 text-sm leading-7 text-neutral-600">
                  {description}
                </p>
              </article>
            ))}
          </div>
        </Container>
      </section>

      <section className="relative py-12 md:py-20">
        <Container>
          <div className="relative overflow-hidden rounded-[2.3rem] border border-white/10 bg-gradient-to-br from-[#121212] via-[#0f0f0f] to-[#1a1a1a] p-8 text-white shadow-[0_30px_90px_rgba(0,0,0,0.28)] md:p-10">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(212,170,93,0.20),transparent_24%),radial-gradient(circle_at_bottom_left,rgba(255,255,255,0.05),transparent_24%)]" />
            <div className="relative">
              <div className="max-w-3xl">
                <p className="text-sm font-medium uppercase tracking-[0.18em] text-[#e4bf7d]">
                  Notre méthode
                </p>
                <h2 className="mt-4 text-3xl font-semibold tracking-tight md:text-4xl">
                  Un accompagnement structuré du premier échange à la signature
                </h2>
              </div>

              <div className="mt-10 grid gap-5 md:grid-cols-3">
                {steps.map(({title, description, icon: Icon}, index) => (
                  <div
                    key={title}
                    className="rounded-[1.6rem] border border-white/10 bg-white/5 p-6 backdrop-blur transition-all duration-300 hover:-translate-y-1 hover:bg-white/[0.07]"
                  >
                    <div className="flex items-center gap-4">
                      <div className={`flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br ${accents[index % accents.length]} text-white shadow-lg`}>
                        <Icon className="h-5 w-5" />
                      </div>
                      <span className="text-sm font-medium text-white/50">
                        0{index + 1}
                      </span>
                    </div>
                    <h3 className="mt-5 text-xl font-semibold">{title}</h3>
                    <p className="mt-3 text-sm leading-7 text-white/75">
                      {description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Container>
      </section>

      <SimulatorBanner kind="pret" />

      <section className="relative pb-20 pt-6 md:pb-24">
        <Container>
          <div className="relative overflow-hidden rounded-[2.2rem] border border-[#e7d0a7] bg-[linear-gradient(135deg,#fff7ea_0%,#ffffff_42%,#faf3e6_100%)] p-8 shadow-[0_18px_50px_rgba(0,0,0,0.05)] md:p-10">
            <div className="absolute right-0 top-0 h-40 w-40 rounded-full bg-[#d9b374]/12 blur-3xl" />
            <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-3xl">
                <p className="text-sm font-medium uppercase tracking-[0.18em] text-[#a56a1f]">
                  Transparence
                </p>
                <h2 className="mt-4 text-3xl font-semibold tracking-tight text-neutral-950 md:text-4xl">
                  Une relation fondée sur la clarté et la confiance
                </h2>
                <p className="mt-5 text-base leading-8 text-neutral-600">
                  Nous vous expliquons les options, les conditions et les
                  implications de chaque choix pour vous permettre d’avancer avec
                  une vision plus sereine de votre projet.
                </p>
              </div>

              <div className="flex flex-wrap gap-3 self-start">
              <Link
                href="/contact"
                className="group inline-flex items-center justify-center gap-2 self-start btn-shine rounded-full bg-gradient-to-r from-neutral-950 via-neutral-800 to-amber-800 px-6 py-3.5 text-sm font-semibold text-white shadow-[0_16px_40px_rgba(17,17,17,0.16)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-neutral-800"
              >
                Nous contacter
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
              </Link>
              <Link
                href="/devis"
                className="inline-flex items-center justify-center gap-2 self-start rounded-full border border-black/10 bg-white/80 px-6 py-3.5 text-sm font-medium text-neutral-800 shadow-sm backdrop-blur transition-all duration-300 hover:-translate-y-0.5 hover:border-black/20"
              >
                Demander mon étude gratuite
                <ArrowRight className="h-4 w-4" />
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
            transform: translateY(24px) scale(0.98);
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