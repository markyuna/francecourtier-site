"use client";

import { motion } from "framer-motion";
import { Clock, User, LineChart, HeartHandshake } from "lucide-react";

import Container from "@/components/layout/Container";

const advantages = [
  {
    title: "Gain de temps",
    description:
      "Nous comparons pour vous les meilleures offres et gérons les démarches à chaque étape.",
    icon: Clock,
  },
  {
    title: "Conseil personnalisé",
    description:
      "Un accompagnement sur mesure, adapté à votre profil et à vos objectifs.",
    icon: User,
  },
  {
    title: "Vision claire de votre financement",
    description:
      "Une compréhension précise de votre capacité d’emprunt et du coût global.",
    icon: LineChart,
  },
  {
    title: "Accompagnement humain et réactif",
    description:
      "Une présence constante, avec une équipe disponible et à l’écoute.",
    icon: HeartHandshake,
  },
];

export default function AdvantagesSection() {
  return (
    <section className="relative overflow-hidden py-20 md:py-24 lg:py-28">
      {/* Background premium */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-[linear-gradient(to_bottom,#ffffff,#fffaf5,#ffffff)]" />
        <div className="absolute left-[-6rem] top-20 h-72 w-72 rounded-full bg-amber-100/30 blur-3xl" />
        <div className="absolute right-[-6rem] top-10 h-80 w-80 rounded-full bg-neutral-900/5 blur-3xl" />
      </div>

      <Container className="relative z-10">
        {/* Header */}
        <div className="mx-auto mb-14 max-w-3xl text-center lg:mb-16">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 rounded-full border border-amber-200/70 bg-white/80 px-5 py-2 text-sm text-neutral-700 shadow-sm backdrop-blur-md"
          >
            <span className="h-2 w-2 rounded-full bg-amber-500" />
            Pourquoi nous choisir
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.05 }}
            className="mt-6 text-3xl font-semibold tracking-[-0.04em] text-neutral-950 sm:text-4xl lg:text-5xl"
          >
            Une approche pensée pour vous offrir
            <span className="block bg-gradient-to-r from-neutral-900 via-neutral-700 to-amber-700 bg-clip-text text-transparent">
              clarté, sérénité et performance.
            </span>
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.55, delay: 0.1 }}
            className="mx-auto mt-5 max-w-2xl text-base leading-8 text-neutral-600 md:text-lg"
          >
            Nous simplifions chaque étape de votre projet immobilier avec une
            expertise claire et un accompagnement humain.
          </motion.p>
        </div>

        {/* Grid */}
        <div className="grid gap-6 md:grid-cols-2 lg:gap-7">
          {advantages.map((item, index) => {
            const Icon = item.icon;

            return (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{
                  duration: 0.5,
                  delay: index * 0.08,
                  ease: "easeOut",
                }}
                className="group relative"
              >
                {/* glow hover */}
                <div className="absolute inset-0 rounded-[2rem] bg-gradient-to-b from-white/70 to-white/30 opacity-0 blur-xl transition duration-500 group-hover:opacity-100" />

                <div className="relative h-full rounded-[2rem] border border-white/70 bg-white/80 p-7 shadow-[0_20px_60px_rgba(17,17,17,0.06)] backdrop-blur-xl transition duration-500 group-hover:-translate-y-1.5 group-hover:shadow-[0_28px_80px_rgba(17,17,17,0.10)] sm:p-8">
                  {/* gradient highlight */}
                  <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(251,191,36,0.14),transparent_34%)]" />

                  <div className="relative z-10 flex items-start gap-5">
                    {/* Icon */}
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-amber-100 bg-gradient-to-br from-amber-50 to-white text-amber-700 shadow-[0_10px_25px_rgba(245,158,11,0.12)]">
                      <Icon size={24} strokeWidth={1.9} />
                    </div>

                    {/* Content */}
                    <div>
                      <h3 className="text-xl font-semibold tracking-[-0.02em] text-neutral-950">
                        {item.title}
                      </h3>

                      <p className="mt-3 text-sm leading-7 text-neutral-600 sm:text-[15px]">
                        {item.description}
                      </p>

                      <div className="mt-5 h-px w-20 bg-gradient-to-r from-amber-300/70 to-transparent" />
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </Container>
    </section>
  );
}