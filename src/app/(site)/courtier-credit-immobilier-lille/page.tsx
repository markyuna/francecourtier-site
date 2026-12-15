import type {Metadata} from "next";
import Link from "next/link";
import {
  ArrowRight,
  Calculator,
  FileSearch,
  Handshake,
  Home,
  Layers,
  MessageCircle,
  Phone,
  ShieldCheck,
  Star,
} from "lucide-react";

import Container from "@/components/layout/Container";
import Reveal from "@/components/home/Reveal";
import WordReveal from "@/components/home/WordReveal";
import JsonLd from "@/components/seo/JsonLd";
import {GUIDES} from "@/lib/guides";
import {LEGAL} from "@/lib/legal";
import {breadcrumbJsonLd, organizationJsonLd} from "@/lib/site";

const PATH = "/courtier-credit-immobilier-lille";

export const metadata: Metadata = {
  title: "Courtier en crédit immobilier à Lille",
  description:
    "France Courtier, courtier en crédit immobilier à Lille : prêt immobilier, rachat de crédits et assurance emprunteur pour les particuliers de la métropole lilloise et des Hauts-de-France. Étude gratuite.",
  alternates: {canonical: PATH},
};

const services = [
  {
    href: "/pret-immobilier",
    icon: Home,
    title: "Prêt immobilier",
    text: "Premier achat, résidence principale ou investissement locatif : nous montons votre dossier et comparons les offres des banques.",
    accent: "from-amber-400 to-orange-500",
  },
  {
    href: "/rachat-credit",
    icon: Layers,
    title: "Rachat de crédits",
    text: "Regroupez vos crédits en une seule mensualité, adaptée à votre budget, avec éventuellement une trésorerie pour un nouveau projet.",
    accent: "from-sky-400 to-indigo-500",
  },
  {
    href: "/assurance-emprunteur",
    icon: ShieldCheck,
    title: "Assurance emprunteur",
    text: "Une assurance aux garanties équivalentes et moins chère, à la souscription ou en cours de prêt grâce à la loi Lemoine.",
    accent: "from-emerald-400 to-teal-500",
  },
];

const reasons = [
  {icon: FileSearch, title: "Un dossier solide", text: "Nous vérifions votre capacité d’emprunt et préparons un dossier complet avant de le présenter aux banques."},
  {icon: Handshake, title: "Plusieurs banques comparées", text: "Nous sollicitons nos partenaires bancaires et négocions taux, assurance et garanties pour vous."},
  {icon: MessageCircle, title: "Un interlocuteur unique", text: "Un courtier vous suit de la première étude jusqu’à l’offre de prêt, et répond à vos questions."},
];

const steps = [
  {title: "Votre demande", text: "Décrivez votre projet en ligne ou par téléphone, et joignez vos justificatifs si vous le souhaitez."},
  {title: "L’étude gratuite", text: "Nous analysons votre situation et vous présentons la stratégie de financement la plus adaptée."},
  {title: "La négociation", text: "Nous consultons les banques, comparons les propositions et vous accompagnons jusqu’à la signature."},
];

export default function LilleBrokerPage() {
  return (
    <main className="relative overflow-hidden bg-[linear-gradient(180deg,#fffaf7_0%,#fff6ef_42%,#ffffff_100%)] py-16 md:py-24">
      <JsonLd data={organizationJsonLd()} />
      <JsonLd
        data={breadcrumbJsonLd([
          {name: "Accueil", path: "/"},
          {name: "Courtier en crédit immobilier à Lille", path: PATH},
        ])}
      />
      <div className="pointer-events-none absolute inset-0">
        <div className="animate-float-slow absolute left-[-8rem] top-[-5rem] h-[22rem] w-[22rem] rounded-full bg-amber-200/50 blur-3xl" />
        <div className="animate-float-slower absolute right-[-6rem] top-[20%] h-[22rem] w-[22rem] rounded-full bg-rose-200/30 blur-3xl" />
      </div>

      <Container className="relative z-10">
        <div className="mx-auto max-w-3xl text-center">
          <p className="inline-flex items-center gap-2 rounded-full border border-amber-200/70 bg-white/80 px-4 py-2 text-xs font-semibold uppercase tracking-[0.22em] text-neutral-600 shadow-sm backdrop-blur">
            <span className="h-2 w-2 animate-pulse rounded-full bg-amber-500" />
            Lille · Hauts-de-France
          </p>
          <h1 className="mt-5 text-4xl font-semibold tracking-tight text-neutral-950 md:text-5xl md:leading-[1.1]">
            <WordReveal text="Votre courtier en crédit immobilier" />{" "}
            <WordReveal text="à Lille" className="text-gradient-animated" delay={0.3} />
          </h1>
          <p className="mt-5 text-base leading-7 text-neutral-600 md:text-lg">
            France Courtier accompagne les particuliers de Lille, de la métropole lilloise et des Hauts-de-France
            dans leur prêt immobilier, leur rachat de crédits et leur assurance emprunteur : nous étudions votre
            projet, négocions avec les banques et vous suivons jusqu’à l’offre de prêt.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              href="/devis"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-neutral-950 px-6 py-3.5 text-sm font-semibold text-white shadow-[0_16px_40px_rgba(0,0,0,0.18)] transition hover:-translate-y-0.5"
            >
              Demander une étude gratuite
              <ArrowRight size={16} aria-hidden />
            </Link>
            <a
              href={LEGAL.phoneHref}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-neutral-200 bg-white px-6 py-3.5 text-sm font-semibold text-neutral-900 transition hover:border-neutral-300"
            >
              <Phone size={16} aria-hidden />
              {LEGAL.phone}
            </a>
          </div>
        </div>

        <section className="mt-16">
          <h2 className="text-center text-2xl font-semibold tracking-[-0.03em] text-neutral-950 md:text-3xl">
            Nos services à Lille et dans la métropole
          </h2>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {services.map(({href, icon: Icon, title, text, accent}, i) => (
              <Reveal key={href} delay={i * 0.06} className="h-full">
                <Link
                  href={href}
                  className="group flex h-full flex-col rounded-[28px] border border-white/70 bg-white/85 p-6 shadow-[0_18px_50px_rgba(17,17,17,0.06)] backdrop-blur transition hover:-translate-y-1"
                >
                  <span className={`inline-flex w-fit rounded-2xl bg-gradient-to-br p-3 text-white shadow-lg ${accent}`}>
                    <Icon size={20} aria-hidden />
                  </span>
                  <h3 className="mt-4 text-lg font-semibold text-neutral-950">{title}</h3>
                  <p className="mt-2 flex-1 text-sm leading-6 text-neutral-600">{text}</p>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-orange-600">
                    En savoir plus
                    <ArrowRight size={15} className="transition group-hover:translate-x-1" aria-hidden />
                  </span>
                </Link>
              </Reveal>
            ))}
          </div>
        </section>

        <section className="mt-16 grid gap-10 lg:grid-cols-2 lg:items-start">
          <div>
            <h2 className="text-2xl font-semibold tracking-[-0.03em] text-neutral-950 md:text-3xl">
              Pourquoi passer par un courtier ?
            </h2>
            <div className="mt-6 space-y-5">
              {reasons.map(({icon: Icon, title, text}) => (
                <div key={title} className="flex gap-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-500/10 text-orange-500">
                    <Icon size={19} aria-hidden />
                  </span>
                  <div>
                    <h3 className="font-semibold text-neutral-950">{title}</h3>
                    <p className="mt-1 text-sm leading-6 text-neutral-600">{text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-[32px] border border-white/70 bg-white/85 p-6 shadow-[0_24px_80px_rgba(15,23,42,0.08)] backdrop-blur md:p-8">
            <h2 className="text-2xl font-semibold tracking-[-0.03em] text-neutral-950">Comment ça se passe ?</h2>
            <ol className="mt-6 space-y-5">
              {steps.map((step, i) => (
                <li key={step.title} className="flex gap-4">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-neutral-950 text-sm font-semibold text-white">
                    {i + 1}
                  </span>
                  <div>
                    <h3 className="font-semibold text-neutral-950">{step.title}</h3>
                    <p className="mt-1 text-sm leading-6 text-neutral-600">{step.text}</p>
                  </div>
                </li>
              ))}
            </ol>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/simulateur"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 px-5 py-3 text-sm font-semibold text-white transition hover:-translate-y-0.5"
              >
                <Calculator size={16} aria-hidden />
                Estimer ma capacité
              </Link>
              <Link
                href="/avis"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-neutral-200 px-5 py-3 text-sm font-semibold text-neutral-900 transition hover:border-neutral-300"
              >
                <Star size={16} aria-hidden />
                Lire les avis clients
              </Link>
            </div>
          </div>
        </section>

        <section className="mt-16">
          <h2 className="text-2xl font-semibold tracking-[-0.03em] text-neutral-950 md:text-3xl">Bien préparer votre projet</h2>
          <ul className="mt-6 grid gap-3 md:grid-cols-3">
            {GUIDES.map((guide) => (
              <li key={guide.slug}>
                <Link
                  href={`/guides/${guide.slug}`}
                  className="group flex h-full items-start justify-between gap-3 rounded-2xl border border-neutral-200 bg-white p-5 text-sm font-medium text-neutral-800 transition hover:border-orange-200"
                >
                  {guide.title}
                  <ArrowRight size={16} className="mt-0.5 shrink-0 text-neutral-400 group-hover:text-orange-500" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </Container>
    </main>
  );
}
