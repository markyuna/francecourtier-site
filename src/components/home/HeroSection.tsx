"use client";

import {motion} from "framer-motion";
import {ArrowRight, Phone, ShieldCheck, Star, Clock3} from "lucide-react";

import Container from "@/components/layout/Container";
import {Link} from "@/i18n/navigation";

const stats = [
  {
    icon: Star,
    value: "90+",
    label: "avis clients",
  },
  {
    icon: Clock3,
    value: "48h",
    label: "pour une première étude",
  },
  {
    icon: ShieldCheck,
    value: "Sur mesure",
    label: "accompagnement personnalisé",
  },
];

export default function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-[radial-gradient(circle_at_top,rgba(212,175,55,0.10),transparent_35%),linear-gradient(to_bottom,#ffffff,#faf8f5)] py-20 md:py-28">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute left-1/2 top-0 h-[420px] w-[420px] -translate-x-1/2 rounded-full bg-amber-200/20 blur-3xl" />
        <div className="absolute right-0 top-20 h-[260px] w-[260px] rounded-full bg-neutral-900/5 blur-3xl" />
      </div>

      <Container className="relative z-10">
        <div className="grid items-center gap-12 lg:grid-cols-[1.15fr_0.85fr]">
          <motion.div
            initial={{opacity: 0, y: 24}}
            animate={{opacity: 1, y: 0}}
            transition={{duration: 0.7, ease: "easeOut"}}
            className="max-w-3xl"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-200 bg-white/80 px-4 py-2 text-sm text-neutral-700 shadow-sm backdrop-blur">
              <span className="h-2 w-2 rounded-full bg-amber-500" />
              Courtage en prêt immobilier, rachat de crédits et assurance emprunteur
            </div>

            <h1 className="mt-6 text-4xl font-semibold leading-tight tracking-[-0.03em] text-neutral-950 sm:text-5xl lg:text-6xl">
              Donnez à votre financement
              <span className="block bg-gradient-to-r from-neutral-950 via-neutral-700 to-amber-700 bg-clip-text text-transparent">
                une stratégie plus claire, plus fluide, plus avantageuse.
              </span>
            </h1>

            <p className="mt-6 max-w-2xl text-base leading-8 text-neutral-600 md:text-lg">
              France Courtier vous accompagne à chaque étape de votre projet
              immobilier avec une approche humaine, rigoureuse et sur mesure pour
              rechercher les meilleures conditions de financement.
            </p>

            <div className="mt-10 flex flex-col gap-4 sm:flex-row">
              <Link
                href="/contact"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-neutral-950 px-6 py-3.5 text-sm font-medium text-white shadow-lg shadow-neutral-950/10 transition hover:-translate-y-0.5 hover:bg-neutral-800"
              >
                Obtenir mon étude gratuite
                <ArrowRight size={16} />
              </Link>

              <a
                href="tel:+33628906130"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-black/10 bg-white px-6 py-3.5 text-sm font-medium text-neutral-900 transition hover:-translate-y-0.5 hover:border-black/20"
              >
                <Phone size={16} />
                Être rappelé
              </a>
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-neutral-600">
              <div className="flex items-center gap-2">
                <Star size={16} className="text-amber-600" />
                90+ avis clients
              </div>
              <div className="flex items-center gap-2">
                <Clock3 size={16} className="text-amber-600" />
                Réponse rapide
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck size={16} className="text-amber-600" />
                Accompagnement personnalisé
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{opacity: 0, x: 24}}
            animate={{opacity: 1, x: 0}}
            transition={{duration: 0.8, delay: 0.15, ease: "easeOut"}}
            className="relative"
          >
            <div className="relative overflow-hidden rounded-[2rem] border border-black/5 bg-white/90 p-6 shadow-[0_20px_80px_rgba(17,17,17,0.08)] backdrop-blur">
              <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-amber-400 via-amber-200 to-transparent" />

              <div className="flex items-center justify-between border-b border-black/5 pb-5">
                <div>
                  <p className="text-sm text-neutral-500">Étude personnalisée</p>
                  <h2 className="mt-1 text-xl font-semibold text-neutral-950">
                    Votre projet, notre analyse
                  </h2>
                </div>
                <div className="rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-700">
                  Sous 48h
                </div>
              </div>

              <div className="mt-6 space-y-4">
                {[
                  "Analyse complète de votre profil emprunteur",
                  "Recherche des meilleures conditions bancaires",
                  "Accompagnement du premier échange jusqu’à la finalisation",
                ].map((item) => (
                  <div
                    key={item}
                    className="flex items-start gap-3 rounded-2xl border border-black/5 bg-neutral-50 px-4 py-4"
                  >
                    <div className="mt-0.5 rounded-full bg-amber-100 p-2 text-amber-700">
                      <ShieldCheck size={16} />
                    </div>
                    <p className="text-sm leading-6 text-neutral-700">{item}</p>
                  </div>
                ))}
              </div>

              <div className="mt-6 grid gap-4 sm:grid-cols-3">
                {stats.map(({icon: Icon, value, label}) => (
                  <div
                    key={label}
                    className="rounded-2xl border border-black/5 bg-white p-4 shadow-sm"
                  >
                    <Icon size={18} className="text-amber-700" />
                    <p className="mt-3 text-lg font-semibold text-neutral-950">{value}</p>
                    <p className="mt-1 text-xs leading-5 text-neutral-500">{label}</p>
                  </div>
                ))}
              </div>

              <div className="mt-6 rounded-2xl bg-neutral-950 px-5 py-4 text-white">
                <p className="text-sm text-white/70">Premier échange</p>
                <p className="mt-1 text-base font-medium">
                  Parlons de votre projet et identifions les meilleures options.
                </p>
              </div>
            </div>

            <div className="absolute -bottom-6 -left-6 hidden rounded-2xl border border-amber-200 bg-white px-4 py-3 shadow-lg lg:block">
              <p className="text-xs text-neutral-500">Accompagnement</p>
              <p className="text-sm font-semibold text-neutral-950">
                Clair, humain et réactif
              </p>
            </div>
          </motion.div>
        </div>
      </Container>
    </section>
  );
}