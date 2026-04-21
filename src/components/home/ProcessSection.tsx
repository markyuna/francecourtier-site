"use client";

import {motion} from "framer-motion";
import {BadgeCheck, FileSearch, Handshake} from "lucide-react";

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
    <section className="relative overflow-hidden py-20 md:py-24 lg:py-28">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-0 top-16 h-64 w-64 rounded-full bg-amber-100/30 blur-3xl" />
        <div className="absolute right-0 top-12 h-72 w-72 rounded-full bg-neutral-900/5 blur-3xl" />
      </div>

      <Container className="relative z-10">
        <div className="mb-12 max-w-3xl lg:mb-14">
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-200/70 bg-white/75 px-4 py-2 text-sm text-neutral-700 shadow-sm backdrop-blur-md">
            <span className="h-2 w-2 rounded-full bg-amber-500" />
            Un parcours simple et fluide
          </div>

          <h2 className="mt-5 text-3xl font-semibold tracking-[-0.03em] text-neutral-950 sm:text-4xl">
            Trois étapes pour faire avancer votre projet avec clarté.
          </h2>

          <p className="mt-4 max-w-2xl text-base leading-8 text-neutral-600 md:text-lg">
            Une méthode structurée pour vous guider, simplifier les décisions et
            sécuriser chaque phase de votre financement.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {steps.map((step, index) => {
            const Icon = step.icon;

            return (
              <motion.div
                key={step.number}
                initial={{opacity: 0, y: 18}}
                whileInView={{opacity: 1, y: 0}}
                viewport={{once: true, amount: 0.25}}
                transition={{duration: 0.5, delay: index * 0.08, ease: "easeOut"}}
                className="group relative"
              >
                <div className="relative h-full overflow-hidden rounded-[2rem] border border-white/60 bg-white/72 p-6 shadow-[0_18px_50px_rgba(17,17,17,0.06)] backdrop-blur-xl transition duration-300 hover:-translate-y-1 hover:shadow-[0_24px_65px_rgba(17,17,17,0.09)] sm:p-7">
                  <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(251,191,36,0.10),transparent_34%)] opacity-80" />

                  <div className="relative z-10 flex h-full flex-col">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-neutral-500">
                          Étape {step.number}
                        </p>
                        <h3 className="mt-3 text-2xl font-semibold tracking-[-0.02em] text-neutral-950">
                          {step.title}
                        </h3>
                      </div>

                      <div className="rounded-2xl border border-amber-100 bg-amber-50/85 p-3 text-amber-700 shadow-sm">
                        <Icon size={22} />
                      </div>
                    </div>

                    <p className="mt-5 flex-1 text-sm leading-7 text-neutral-600 sm:text-[15px]">
                      {step.description}
                    </p>

                    <div className="mt-8 flex items-center gap-3 pt-5">
                      <div className="h-px flex-1 bg-gradient-to-r from-black/10 to-transparent" />
                      <span className="text-sm font-medium text-neutral-400">
                        {step.number}
                      </span>
                    </div>
                  </div>
                </div>

                {index < steps.length - 1 ? (
                  <div className="pointer-events-none absolute -right-3 top-1/2 hidden h-px w-6 -translate-y-1/2 bg-gradient-to-r from-black/10 to-transparent lg:block" />
                ) : null}
              </motion.div>
            );
          })}
        </div>
      </Container>
    </section>
  );
}