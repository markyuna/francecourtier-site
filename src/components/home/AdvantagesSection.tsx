"use client";

import { motion } from "framer-motion";
import {
  Clock3,
  HandHelping,
  LineChart,
  ShieldCheck,
} from "lucide-react";

import Container from "@/components/layout/Container";

const advantages = [
  {
    title: "Gain de temps",
    description: "Des démarches simplifiées et un accompagnement plus fluide.",
    icon: Clock3,
    accent: "from-amber-400 to-orange-500",
  },
  {
    title: "Conseil personnalisé",
    description: "Des solutions adaptées à votre situation et à vos objectifs.",
    icon: HandHelping,
    accent: "from-rose-400 to-pink-500",
  },
  {
    title: "Vision claire de votre financement",
    description: "Une lecture plus précise de votre capacité d’emprunt.",
    icon: LineChart,
    accent: "from-emerald-400 to-teal-500",
  },
  {
    title: "Accompagnement humain et réactif",
    description: "Une présence disponible à chaque étape de votre projet.",
    icon: ShieldCheck,
    accent: "from-sky-400 to-indigo-500",
  },
];

export default function AdvantagesSection() {
  return (
    <section className="relative overflow-hidden py-20 md:py-24 lg:py-28">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-[linear-gradient(to_bottom,#ffffff,#fffaf6,#ffffff)]" />
        <div className="absolute left-[-5rem] top-20 h-64 w-64 rounded-full bg-amber-100/30 blur-3xl" />
        <div className="absolute right-[-5rem] top-10 h-72 w-72 rounded-full bg-neutral-900/5 blur-3xl" />
      </div>

      <Container className="relative z-10">
        <div className="mb-12 max-w-3xl lg:mb-14">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45, ease: "easeOut" }}
            className="inline-flex items-center gap-2 rounded-full border border-amber-200/70 bg-white/80 px-4 py-2 text-sm text-neutral-700 shadow-sm backdrop-blur-md"
          >
            <span className="h-2 w-2 rounded-full bg-amber-500" />
            Pourquoi choisir France Courtier
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.55, delay: 0.05, ease: "easeOut" }}
            className="mt-5 text-3xl font-semibold tracking-[-0.04em] text-neutral-950 sm:text-4xl lg:text-[2.8rem]"
          >
            Un accompagnement pensé pour avancer
            <span className="text-gradient-animated block">
              avec plus de clarté et de sérénité.
            </span>
          </motion.h2>
        </div>

        <div className="grid gap-5 md:grid-cols-2 lg:gap-6">
          {advantages.map((item, index) => {
            const Icon = item.icon;

            return (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, x: index % 2 === 0 ? -40 : 40 }}
                whileInView={{ opacity: 1, x: 0 }}
                whileHover={{ scale: 1.02 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{
                  duration: 0.5,
                  delay: index * 0.08,
                  ease: "easeOut",
                }}
                className="group relative"
              >
                <div className="absolute inset-0 rounded-[1.9rem] bg-gradient-to-b from-white/60 to-white/20 opacity-0 blur-xl transition duration-500 group-hover:opacity-100" />

                <div className="relative h-full rounded-[1.9rem] border border-white/70 bg-white/80 p-6 shadow-[0_18px_50px_rgba(17,17,17,0.06)] backdrop-blur-xl transition duration-300 group-hover:-translate-y-1 group-hover:shadow-[0_24px_65px_rgba(17,17,17,0.09)] sm:p-7">
                  <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(251,191,36,0.12),transparent_34%)]" />
                  <div className="relative z-10 flex items-start gap-4">
                    <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${item.accent} text-white shadow-lg transition duration-500 group-hover:rotate-6 group-hover:scale-110`}>
                      <Icon size={21} strokeWidth={1.9} />
                    </div>

                    <div className="min-w-0">
                      <h3 className="text-lg font-semibold tracking-[-0.02em] text-neutral-950 sm:text-[1.35rem]">
                        {item.title}
                      </h3>

                      <p className="mt-2 text-sm leading-7 text-neutral-600 sm:text-[15px]">
                        {item.description}
                      </p>

                      <div className={`mt-5 h-0.5 w-16 rounded-full bg-gradient-to-r ${item.accent} transition-all duration-500 group-hover:w-28`} />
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