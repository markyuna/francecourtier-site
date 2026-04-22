"use client";

import { motion } from "framer-motion";
import { ArrowRight, BadgeCheck, FileSearch, Handshake } from "lucide-react";

import Container from "@/components/layout/Container";

const steps = [
  {
    number: "01",
    title: "Analyse du projet",
    description:
      "Étude de votre situation, de vos objectifs et de votre capacité de financement pour construire une stratégie adaptée.",
    icon: FileSearch,
  },
  {
    number: "02",
    title: "Négociation",
    description:
      "Recherche des meilleures conditions auprès des partenaires bancaires et sélection des solutions les plus pertinentes.",
    icon: Handshake,
  },
  {
    number: "03",
    title: "Accompagnement",
    description:
      "Suivi rigoureux jusqu’à la concrétisation de votre dossier avec un accompagnement clair à chaque étape.",
    icon: BadgeCheck,
  },
];

export default function ProcessSection() {
  return (
    <section className="relative overflow-hidden py-20 md:py-24 lg:py-32">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(255,255,255,0.96),rgba(255,251,245,0.98),rgba(255,255,255,1))]" />
        <div className="absolute left-[-8rem] top-20 h-72 w-72 rounded-full bg-amber-100/35 blur-3xl" />
        <div className="absolute right-[-6rem] top-10 h-80 w-80 rounded-full bg-neutral-900/5 blur-3xl" />
        <div className="absolute bottom-0 left-1/2 h-40 w-[38rem] -translate-x-1/2 bg-[radial-gradient(circle,rgba(251,191,36,0.10),transparent_65%)] blur-3xl" />
      </div>

      <Container className="relative z-10">
        <div className="mx-auto mb-14 max-w-3xl text-center lg:mb-16">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="inline-flex items-center gap-3 rounded-full border border-amber-200/70 bg-white/80 px-5 py-2.5 text-sm text-neutral-700 shadow-[0_10px_30px_rgba(17,17,17,0.05)] backdrop-blur-md"
          >
            <span className="h-2 w-2 rounded-full bg-amber-500 shadow-[0_0_0_6px_rgba(245,158,11,0.10)]" />
            Un parcours simple et fluide
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.6, delay: 0.05, ease: "easeOut" }}
            className="mt-6 text-3xl font-semibold tracking-[-0.04em] text-neutral-950 sm:text-4xl lg:text-5xl"
          >
            Trois étapes pour faire avancer votre projet
            <span className="block bg-gradient-to-r from-neutral-900 via-neutral-700 to-amber-700 bg-clip-text text-transparent">
              avec clarté et sérénité.
            </span>
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.55, delay: 0.12, ease: "easeOut" }}
            className="mx-auto mt-5 max-w-2xl text-base leading-8 text-neutral-600 md:text-lg"
          >
            Une méthode structurée pour vous guider, simplifier les décisions et
            sécuriser chaque phase de votre financement.
          </motion.p>
        </div>

        <div className="relative grid gap-6 lg:grid-cols-3 lg:gap-7">
          {steps.map((step, index) => {
            const Icon = step.icon;

            return (
              <motion.div
                key={step.number}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{
                  duration: 0.55,
                  delay: index * 0.1,
                  ease: "easeOut",
                }}
                className="group relative"
              >
                <div className="absolute inset-0 rounded-[2rem] bg-gradient-to-b from-white/70 to-white/30 opacity-0 blur-xl transition duration-500 group-hover:opacity-100" />

                <div className="relative flex h-full flex-col overflow-hidden rounded-[2rem] border border-white/70 bg-white/80 p-7 shadow-[0_20px_60px_rgba(17,17,17,0.06)] backdrop-blur-xl transition duration-500 group-hover:-translate-y-1.5 group-hover:shadow-[0_28px_80px_rgba(17,17,17,0.10)] sm:p-8">
                  <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(251,191,36,0.14),transparent_34%)] opacity-90" />
                  <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-amber-300/70 to-transparent" />

                  <div className="relative z-10 flex h-full flex-col">
                    <div className="flex items-start justify-between gap-5">
                      <div className="flex items-start gap-4">
                        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-amber-100 bg-gradient-to-br from-amber-50 to-white text-amber-700 shadow-[0_10px_25px_rgba(245,158,11,0.12)]">
                          <Icon size={24} strokeWidth={1.9} />
                        </div>

                        <div>
                          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-neutral-400">
                            Étape {step.number}
                          </p>
                          <h3 className="mt-2 text-2xl font-semibold tracking-[-0.03em] text-neutral-950">
                            {step.title}
                          </h3>
                        </div>
                      </div>

                      <div className="hidden rounded-full border border-black/5 bg-white/80 px-3 py-1 text-xs font-medium text-neutral-400 shadow-sm sm:block">
                        {step.number}
                      </div>
                    </div>

                    <div className="mt-6 h-px w-full bg-gradient-to-r from-amber-200/80 via-black/5 to-transparent" />

                    <p className="mt-6 flex-1 text-sm leading-7 text-neutral-600 sm:text-[15px]">
                      {step.description}
                    </p>

                    <div className="mt-8 flex items-center justify-between pt-2">
                      <span className="text-sm font-medium text-neutral-400">
                        France Courtier
                      </span>

                      <div className="flex h-10 w-10 items-center justify-center rounded-full border border-black/5 bg-white text-neutral-500 shadow-sm transition duration-300 group-hover:border-amber-200 group-hover:text-amber-700">
                        <ArrowRight size={16} />
                      </div>
                    </div>
                  </div>
                </div>

                {index < steps.length - 1 ? (
                  <div className="pointer-events-none absolute -right-4 top-1/2 hidden w-8 -translate-y-1/2 items-center justify-center lg:flex">
                    <div className="h-px w-full bg-gradient-to-r from-black/10 via-amber-200/70 to-transparent" />
                  </div>
                ) : null}
              </motion.div>
            );
          })}
        </div>
      </Container>
    </section>
  );
}