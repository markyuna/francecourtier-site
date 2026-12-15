import type {Metadata} from "next";
import {BellRing, Clock3, Link2, ShieldCheck} from "lucide-react";

import Container from "@/components/layout/Container";
import Reveal from "@/components/home/Reveal";
import WordReveal from "@/components/home/WordReveal";
import PartnerForm from "@/components/partners/PartnerForm";

export const metadata: Metadata = {
  title: "Devenir partenaire | France Courtier",
  description:
    "Agents immobiliers, notaires, promoteurs, conseillers en patrimoine : confiez le financement de vos clients à France Courtier, courtier en crédit immobilier à Lille.",
  alternates: {canonical: "/partenaires"},
};

const benefits = [
  {
    icon: ShieldCheck,
    title: "Des projets mieux préparés",
    text: "Le financement de vos clients est étudié dès le début du projet, pour aborder le compromis plus sereinement.",
    accent: "from-emerald-400 to-teal-500",
  },
  {
    icon: Clock3,
    title: "Une réponse rapide",
    text: "Une première étude du dossier sous 48 h, et un interlocuteur unique pour vos clients.",
    accent: "from-amber-400 to-orange-500",
  },
  {
    icon: BellRing,
    title: "Vous restez informé",
    text: "Avec l’accord de votre client, nous vous tenons au courant des grandes étapes de son dossier.",
    accent: "from-sky-400 to-indigo-500",
  },
  {
    icon: Link2,
    title: "Votre lien de recommandation",
    text: "Partagez votre lien personnel : les demandes de vos clients nous arrivent directement, à votre nom.",
    accent: "from-rose-400 to-pink-500",
  },
];

const steps = [
  {title: "Faisons connaissance", text: "Envoyez le formulaire : nous vous appelons pour parler de votre activité et de vos clients."},
  {title: "Recevez votre lien", text: "Nous vous transmettons un lien de recommandation personnel, à partager par e-mail, SMS ou sur votre site."},
  {title: "Nous nous occupons du reste", text: "Vos clients déposent leur demande ; nous étudions leur dossier et négocions avec les banques."},
];

export default function PartenairesPage() {
  return (
    <main className="relative overflow-hidden bg-[linear-gradient(180deg,#fffaf7_0%,#fff6ef_42%,#ffffff_100%)] py-16 md:py-24">
      <div className="pointer-events-none absolute inset-0">
        <div className="animate-float-slow absolute left-[-8rem] top-[-5rem] h-[22rem] w-[22rem] rounded-full bg-amber-200/50 blur-3xl" />
        <div className="animate-float-slower absolute right-[-6rem] top-[20%] h-[22rem] w-[22rem] rounded-full bg-emerald-200/30 blur-3xl" />
      </div>

      <Container className="relative z-10">
        <div className="mx-auto max-w-3xl text-center">
          <p className="inline-flex items-center gap-2 rounded-full border border-amber-200/70 bg-white/80 px-4 py-2 text-xs font-semibold uppercase tracking-[0.22em] text-neutral-600 shadow-sm backdrop-blur">
            <span className="h-2 w-2 animate-pulse rounded-full bg-amber-500" />
            Partenaires
          </p>
          <h1 className="mt-5 text-4xl font-semibold tracking-tight text-neutral-950 md:text-5xl md:leading-[1.1]">
            <WordReveal text="Sécurisez le financement" />{" "}
            <WordReveal text="de vos clients" className="text-gradient-animated" delay={0.25} />
          </h1>
          <p className="mt-5 text-base leading-7 text-neutral-600 md:text-lg">
            Agents immobiliers, notaires, promoteurs, conseillers en patrimoine : confiez-nous le financement de
            vos clients. Nous étudions leur dossier, négocions avec les banques et assurons le suivi jusqu’à
            l’offre de prêt.
          </p>
        </div>

        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {benefits.map(({icon: Icon, title, text, accent}, i) => (
            <Reveal key={title} delay={i * 0.06} className="h-full">
              <div className="h-full rounded-[28px] border border-white/70 bg-white/85 p-6 shadow-[0_18px_50px_rgba(17,17,17,0.06)] backdrop-blur">
                <span className={`inline-flex rounded-2xl bg-gradient-to-br p-3 text-white shadow-lg ${accent}`}>
                  <Icon size={20} aria-hidden />
                </span>
                <h2 className="mt-4 text-lg font-semibold text-neutral-950">{title}</h2>
                <p className="mt-2 text-sm leading-6 text-neutral-600">{text}</p>
              </div>
            </Reveal>
          ))}
        </div>

        <div className="mt-14 grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
          <div>
            <h2 className="text-2xl font-semibold tracking-[-0.03em] text-neutral-950 md:text-3xl">Comment ça marche ?</h2>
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
          </div>

          <div id="formulaire" className="rounded-[32px] border border-white/70 bg-white/85 p-6 shadow-[0_24px_80px_rgba(15,23,42,0.10)] backdrop-blur md:p-8">
            <h2 className="text-2xl font-semibold tracking-[-0.03em] text-neutral-950">Devenir partenaire</h2>
            <p className="mb-6 mt-2 text-sm leading-6 text-neutral-600">
              Quelques informations pour préparer notre premier échange.
            </p>
            <PartnerForm />
          </div>
        </div>
      </Container>
    </main>
  );
}
