import type {Metadata} from "next";
import Link from "next/link";
import {
  ArrowRight,
  HeartHandshake,
  Mail,
  MapPin,
  Phone,
  SlidersHorizontal,
  Sparkles,
  Zap,
} from "lucide-react";

import ContactForm from "@/components/contact/ContactForm";
import Container from "@/components/layout/Container";
import Reveal from "@/components/home/Reveal";
import WordReveal from "@/components/home/WordReveal";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Contactez France Courtier par téléphone, e-mail ou formulaire pour parler de votre projet de prêt immobilier, de rachat de crédits ou d’assurance emprunteur.",
  alternates: {canonical: "/contact"},
};

const contactDetails = [
  {
    title: "Téléphone",
    value: "06 28 90 61 30",
    href: "tel:+33628906130",
    icon: Phone,
    accent: "from-amber-400 to-orange-500",
  },
  {
    title: "E-mail",
    value: "contact@francecourtier.fr",
    href: "mailto:contact@francecourtier.fr",
    icon: Mail,
    accent: "from-sky-400 to-indigo-500",
  },
  {
    title: "Adresse",
    value: "Lille 59000",
    href: "https://maps.google.com/?q=Lille+59000",
    icon: MapPin,
    accent: "from-emerald-400 to-teal-500",
  },
];

const highlights = [
  {label: "Accompagnement réactif et personnalisé", icon: Zap, accent: "from-amber-400 to-orange-500"},
  {label: "Étude claire de votre situation", icon: HeartHandshake, accent: "from-rose-400 to-pink-500"},
  {label: "Solutions sur mesure selon votre projet", icon: SlidersHorizontal, accent: "from-sky-400 to-indigo-500"},
];

export default function ContactPage() {
  return (
    <main className="relative overflow-hidden bg-[linear-gradient(180deg,#fffaf7_0%,#fff6ef_42%,#ffffff_100%)] py-16 md:py-24">
      {/* BACKGROUND GLOW */}
      <div className="pointer-events-none absolute inset-0">
        <div className="animate-float-slow absolute left-[-8rem] top-[-5rem] h-[22rem] w-[22rem] rounded-full bg-amber-200/50 blur-3xl" />
        <div className="animate-float-slower absolute right-[-6rem] top-[20%] h-[22rem] w-[22rem] rounded-full bg-rose-200/40 blur-3xl" />
        <div className="animate-float-slow absolute bottom-[-8rem] left-1/2 h-[20rem] w-[20rem] -translate-x-1/2 rounded-full bg-sky-200/30 blur-3xl" />
      </div>

      <Container className="relative z-10">
        <div className="grid gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:items-start">
          
          {/* ================= FORMULAIRE (LEFT) ================= */}
          <Reveal x={-30} y={0} className="lg:sticky lg:top-24">
            <div className="relative overflow-hidden rounded-[32px] border border-white/70 bg-white/85 p-6 shadow-[0_24px_80px_rgba(15,23,42,0.10)] backdrop-blur md:p-8">
              
              {/* glow inside card */}
              <div className="pointer-events-none absolute inset-0">
                <div className="absolute right-0 top-0 h-32 w-32 rounded-full bg-[#f7d9c0]/50 blur-3xl" />
                <div className="absolute bottom-0 left-0 h-28 w-28 rounded-full bg-[#fdebdc]/60 blur-3xl" />
              </div>

              <div className="relative z-10 mb-6">
                <p className="mb-2 text-sm font-semibold uppercase tracking-[0.20em] text-[#b56b37]">
                  Contactez-nous
                </p>
                <h2 className="text-2xl font-semibold tracking-[-0.03em] text-neutral-950 md:text-3xl">
                  <WordReveal text="Parlez-nous de" />{" "}
                  <WordReveal text="votre projet" className="text-gradient-animated" delay={0.15} />
                </h2>
                <p className="mt-3 text-sm leading-7 text-neutral-600 md:text-base">
                  Remplissez le formulaire ci-dessous. Nous revenons vers vous rapidement avec une réponse claire et adaptée à votre besoin.
                </p>
              </div>

              <ContactForm />
            </div>
          </Reveal>

          {/* ================= CONTENU (RIGHT) ================= */}
          <div className="space-y-8">
            
            {/* badge */}
            <div className="inline-flex items-center gap-2 rounded-full border border-[#d6b08b]/40 bg-white/70 px-4 py-2 text-sm font-medium text-[#9a6235] shadow-sm backdrop-blur">
              <Sparkles className="h-4 w-4 animate-pulse" />
              Contact France Courtier
            </div>

            {/* title */}
            <div className="max-w-2xl space-y-5">
              <h1 className="text-4xl font-semibold tracking-[-0.04em] text-neutral-950 md:text-5xl md:leading-[1.05]">
                <WordReveal text="Vous souhaitez être accompagné" />{" "}
                <WordReveal text="pour votre projet ?" className="text-gradient-animated" delay={0.25} />
              </h1>

              <p className="max-w-xl text-base leading-8 text-neutral-600 md:text-lg">
                Contactez-nous pour bénéficier d’un accompagnement précis, humain et efficace. Chaque demande est étudiée avec attention afin de vous orienter vers la meilleure solution.
              </p>
            </div>

            {/* highlights */}
            <div className="grid gap-4 sm:grid-cols-3">
              {highlights.map((item, index) => {
                const Icon = item.icon;

                return (
                  <Reveal key={item.label} delay={index * 0.1}>
                    <div className="group h-full rounded-2xl border border-white/70 bg-white/75 p-4 shadow-[0_10px_30px_rgba(15,23,42,0.06)] backdrop-blur transition duration-300 hover:-translate-y-1 hover:shadow-[0_18px_40px_rgba(15,23,42,0.10)]">
                      <div className={`mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${item.accent} text-white shadow-lg transition duration-500 group-hover:rotate-6 group-hover:scale-110`}>
                        <Icon className="h-5 w-5" />
                      </div>
                      <p className="text-sm font-medium leading-6 text-neutral-700">
                        {item.label}
                      </p>
                    </div>
                  </Reveal>
                );
              })}
            </div>

            {/* coordonnées */}
            <Reveal delay={0.1} className="rounded-[28px] border border-white/70 bg-white/80 p-6 shadow-[0_20px_60px_rgba(15,23,42,0.08)] backdrop-blur md:p-8">
              <div className="mb-4">
                <p className="text-lg font-semibold text-neutral-900">
                  Samya MARSAOUI by France Courtier
                </p>
                <p className="text-sm text-neutral-500">
                  Lille 59000
                </p>
              </div>

              <div className="space-y-4">
                {contactDetails.map((item) => {
                  const Icon = item.icon;

                  return (
                    <a
                      key={item.title}
                      href={item.href}
                      target={item.title === "Adresse" ? "_blank" : undefined}
                      rel={item.title === "Adresse" ? "noreferrer" : undefined}
                      className="group flex items-center justify-between rounded-2xl border border-neutral-200/70 bg-white px-4 py-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#e3b891] hover:shadow-[0_12px_30px_rgba(201,121,63,0.10)]"
                    >
                      <div className="flex items-center gap-4">
                        <div className={`flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${item.accent} text-white shadow-md transition duration-500 group-hover:rotate-6 group-hover:scale-110`}>
                          <Icon className="h-5 w-5" />
                        </div>
                        <div>
                          <p className="text-xs uppercase tracking-[0.16em] text-neutral-400">
                            {item.title}
                          </p>
                          <p className="text-sm font-medium text-neutral-800 md:text-base">
                            {item.value}
                          </p>
                        </div>
                      </div>

                      <ArrowRight className="h-4 w-4 text-neutral-400 transition-transform duration-300 group-hover:translate-x-1 group-hover:text-[#c9793f]" />
                    </a>
                  );
                })}
              </div>
            </Reveal>

            {/* CTA devis */}
            <Reveal delay={0.15}>
              <div className="relative overflow-hidden rounded-[28px] bg-neutral-950 p-6 text-white md:p-8">
                <div className="animate-float-slow pointer-events-none absolute -right-10 -top-16 h-56 w-56 rounded-full bg-amber-500/30 blur-3xl" />
                <div className="relative">
                  <p className="text-lg font-semibold">Vous préférez déposer un dossier complet ?</p>
                  <p className="mt-2 text-sm leading-7 text-neutral-300">
                    Transmettez vos documents et recevez une première étude personnalisée.
                  </p>
                  <Link
                    href="/devis"
                    className="btn-shine group mt-5 inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-neutral-950 transition duration-300 hover:-translate-y-0.5"
                  >
                    Demander mon étude gratuite
                    <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
                  </Link>
                </div>
              </div>
            </Reveal>
          </div>

        </div>
      </Container>
    </main>
  );
}