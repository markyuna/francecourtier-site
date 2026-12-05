"use client";

import Link from "next/link";
import {motion} from "framer-motion";
import {ArrowRight, CheckCircle2, Phone} from "lucide-react";

import Container from "@/components/layout/Container";
import WordReveal from "@/components/home/WordReveal";

const perks = ["Étude gratuite", "Réponse rapide", "Sans engagement"];

export default function FinalCtaSection() {
  return (
    <section className="py-20 md:py-24">
      <Container>
        <motion.div
          initial={{opacity: 0, y: 30, scale: 0.98}}
          whileInView={{opacity: 1, y: 0, scale: 1}}
          viewport={{once: true, amount: 0.3}}
          transition={{duration: 0.7, ease: "easeOut"}}
          className="relative overflow-hidden rounded-[2rem] bg-neutral-950 px-6 py-14 text-white md:px-12 md:py-20"
        >
          <div className="pointer-events-none absolute inset-0">
            <div className="animate-float-slow absolute -right-20 -top-24 h-96 w-96 rounded-full bg-amber-500/30 blur-3xl" />
            <div className="animate-float-slower absolute -bottom-32 left-1/3 h-96 w-96 rounded-full bg-rose-500/20 blur-3xl" />
            <div className="absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.08)_1px,transparent_1px)] [background-size:22px_22px] [mask-image:linear-gradient(to_right,transparent,black)]" />
          </div>

          <div className="relative max-w-2xl">
            <h2 className="text-3xl font-semibold tracking-tight md:text-5xl md:leading-[1.1]">
              <WordReveal text="Donnez à votre projet immobilier un" />{" "}
              <WordReveal
                text="accompagnement à la hauteur."
                className="text-gradient-animated"
                delay={0.3}
              />
            </h2>

            <motion.p
              initial={{opacity: 0, y: 12}}
              whileInView={{opacity: 1, y: 0}}
              viewport={{once: true}}
              transition={{delay: 0.5, duration: 0.5}}
              className="mt-5 text-lg text-neutral-300"
            >
              Parlez-nous de votre besoin et recevez une première étude personnalisée.
            </motion.p>

            <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-neutral-300">
              {perks.map((perk, i) => (
                <motion.li
                  key={perk}
                  initial={{opacity: 0, x: -10}}
                  whileInView={{opacity: 1, x: 0}}
                  viewport={{once: true}}
                  transition={{delay: 0.6 + i * 0.1, duration: 0.4}}
                  className="flex items-center gap-2"
                >
                  <CheckCircle2 size={16} className="text-amber-400" />
                  {perk}
                </motion.li>
              ))}
            </ul>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <Link
                href="/devis"
                className="btn-shine group inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 text-sm font-semibold text-neutral-950 shadow-[0_10px_40px_rgba(245,158,11,0.35)] transition duration-300 hover:-translate-y-0.5 hover:bg-amber-50"
              >
                Demander mon étude gratuite
                <ArrowRight size={16} className="transition group-hover:translate-x-1" />
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 rounded-full border border-white/20 px-6 py-3.5 text-sm font-medium text-white transition hover:border-white/40 hover:bg-white/10"
              >
                <Phone size={15} />
                Nous contacter
              </Link>
            </div>
          </div>
        </motion.div>
      </Container>
    </section>
  );
}
