"use client";

import Link from "next/link";
import {motion} from "framer-motion";
import {ArrowRight, Building2, Calculator, ShieldCheck, Wallet} from "lucide-react";

import Container from "@/components/layout/Container";
import WordReveal from "@/components/home/WordReveal";

const services = [
  {
    title: "Prêt immobilier",
    description:
      "Résidence principale, investissement locatif ou primo-accession avec un accompagnement clair à chaque étape.",
    icon: Building2,
    href: "/pret-immobilier",
    eyebrow: "Financement",
    accent: "from-amber-400 to-orange-500",
    glow: "rgba(251,191,36,0.22)",
  },
  {
    title: "Rachat de crédit",
    description:
      "Rééquilibrez vos mensualités, simplifiez votre gestion budgétaire et retrouvez une vision plus sereine.",
    icon: Wallet,
    href: "/rachat-credit",
    eyebrow: "Optimisation",
    accent: "from-emerald-400 to-teal-500",
    glow: "rgba(52,211,153,0.22)",
  },
  {
    title: "Assurance emprunteur",
    description:
      "Réduisez le coût global de votre prêt grâce à une couverture adaptée à votre profil et à votre projet.",
    icon: ShieldCheck,
    href: "/assurance-emprunteur",
    eyebrow: "Protection",
    accent: "from-sky-400 to-indigo-500",
    glow: "rgba(56,189,248,0.22)",
  },
];

export default function ServicesSection() {
  return (
    <section className="relative overflow-hidden py-20 md:py-24 lg:py-28">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-0 top-10 h-56 w-56 rounded-full bg-amber-100/40 blur-3xl" />
        <div className="absolute right-0 top-20 h-64 w-64 rounded-full bg-neutral-900/5 blur-3xl" />
      </div>

      <Container className="relative z-10">
        <div className="mb-12 flex flex-col gap-6 lg:mb-14 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-200/70 bg-white/75 px-4 py-2 text-sm text-neutral-700 shadow-sm backdrop-blur-md">
              <span className="h-2 w-2 rounded-full bg-amber-500" />
              Nos expertises
            </div>

            <h2 className="mt-5 text-3xl font-semibold tracking-[-0.03em] text-neutral-950 sm:text-4xl lg:text-5xl">
              <WordReveal text="Des solutions pensées pour" />{" "}
              <WordReveal text="chaque besoin de financement." className="text-gradient-animated" delay={0.25} />
            </h2>

            <p className="mt-4 max-w-2xl text-base leading-8 text-neutral-600 md:text-lg">
              Un accompagnement structuré, humain et stratégique pour vous aider
              à avancer avec plus de clarté, de sérénité et d’efficacité.
            </p>
          </div>

          <Link
            href="/devis"
            className="inline-flex items-center gap-2 self-start rounded-full border border-black/10 bg-white/80 px-5 py-3 text-sm font-medium text-neutral-900 shadow-sm backdrop-blur transition duration-300 hover:-translate-y-0.5 hover:border-black/20"
          >
            Parler de mon projet
            <ArrowRight size={16} />
          </Link>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {services.map((service, index) => {
            const Icon = service.icon;

            return (
              <motion.div
                key={service.title}
                initial={{opacity: 0, y: 40, scale: 0.96}}
                whileInView={{opacity: 1, y: 0, scale: 1}}
                whileHover={{y: -6}}
                viewport={{once: true, amount: 0.3}}
                transition={{duration: 0.5, delay: index * 0.08, ease: "easeOut"}}
                className="group h-full"
              >
                <Link
                  href={service.href}
                  className="relative flex h-full flex-col overflow-hidden rounded-[2rem] border border-white/60 bg-white/72 p-6 shadow-[0_18px_50px_rgba(17,17,17,0.06)] backdrop-blur-xl transition duration-300 hover:-translate-y-1 hover:shadow-[0_24px_65px_rgba(17,17,17,0.09)] sm:p-7"
                >
                  <div
                    className="pointer-events-none absolute inset-0 opacity-90"
                    style={{background: `radial-gradient(circle at top right, ${service.glow}, transparent 40%)`}}
                  />
                  <div className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${service.accent}`} />

                  <div className="relative z-10 flex h-full flex-col">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-[11px] uppercase tracking-[0.18em] text-neutral-500">
                          {service.eyebrow}
                        </p>
                        <h3 className="mt-3 text-2xl font-semibold tracking-[-0.02em] text-neutral-950">
                          {service.title}
                        </h3>
                      </div>

                      <div className={`rounded-2xl bg-gradient-to-br ${service.accent} p-3 text-white shadow-lg transition duration-500 group-hover:rotate-6 group-hover:scale-110`}>
                        <Icon size={22} />
                      </div>
                    </div>

                    <p className="mt-5 flex-1 text-sm leading-7 text-neutral-600 sm:text-[15px]">
                      {service.description}
                    </p>

                    <div className="mt-8 flex items-center justify-between border-t border-black/5 pt-5">
                      <span className="text-sm font-medium text-neutral-900">
                        Découvrir
                      </span>

                      <div className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-black/10 bg-white text-neutral-900 transition duration-300 group-hover:translate-x-1 group-hover:border-black/20">
                        <ArrowRight size={16} />
                      </div>
                    </div>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>

        <div className="mt-8 flex justify-center">
          <Link
            href="/simulateur"
            className="group inline-flex items-center gap-2 rounded-full border border-black/10 bg-white/80 px-5 py-3 text-sm font-medium text-neutral-900 shadow-sm backdrop-blur transition duration-300 hover:-translate-y-0.5 hover:border-black/20"
          >
            <Calculator size={16} className="text-amber-600" />
            Tester mon éligibilité en 2 minutes
            <ArrowRight size={16} className="transition-transform duration-300 group-hover:translate-x-0.5" />
          </Link>
        </div>
      </Container>
    </section>
  );
}