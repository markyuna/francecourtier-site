"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Phone,
  ShieldCheck,
  Star,
  Clock3,
} from "lucide-react";

import Container from "@/components/layout/Container";
import { Link } from "@/i18n/navigation";

type GoogleReviewsSummary = {
  ok?: boolean;
  userRatingCount?: number;
  rating?: number | null;
  googleMapsUri?: string | null;
};

type StatItem = {
  icon: typeof Star;
  value: string;
  label: string;
  sublabel?: string;
};

function safeJsonParse<T>(value: string): T | null {
  try {
    return JSON.parse(value) as T;
  } catch {
    return null;
  }
}

export default function HeroSection() {
  const [reviewsCount, setReviewsCount] = useState<number | null>(null);
  const [rating, setRating] = useState<number | null>(null);
  const [googleMapsUri, setGoogleMapsUri] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function loadGoogleSummary() {
      try {
        const response = await fetch("/api/google-reviews", {
          method: "GET",
          cache: "no-store",
        });

        const rawText = await response.text();
        const data = safeJsonParse<GoogleReviewsSummary>(rawText);

        if (!active || !response.ok || !data) return;

        setReviewsCount(
          typeof data.userRatingCount === "number" ? data.userRatingCount : null
        );
        setRating(typeof data.rating === "number" ? data.rating : null);
        setGoogleMapsUri(
          typeof data.googleMapsUri === "string" ? data.googleMapsUri : null
        );
      } catch {
        if (!active) return;
        setReviewsCount(null);
        setRating(null);
        setGoogleMapsUri(null);
      }
    }

    loadGoogleSummary();

    return () => {
      active = false;
    };
  }, []);

  const stats = useMemo<StatItem[]>(
    () => [
      {
        icon: Star,
        value: reviewsCount ? String(reviewsCount) : "90+",
        label: "avis Google",
        sublabel: rating ? `Note moyenne ${rating.toFixed(1)}/5` : undefined,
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
    ],
    [reviewsCount, rating]
  );

  return (
    <section className="relative overflow-hidden bg-[radial-gradient(circle_at_top,rgba(212,175,55,0.12),transparent_34%),linear-gradient(to_bottom,#fffdf9,#faf7f1)] py-20 md:py-28 lg:py-32">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-1/2 top-0 h-[420px] w-[420px] -translate-x-1/2 rounded-full bg-amber-200/25 blur-3xl" />
        <div className="absolute -left-16 top-36 h-[240px] w-[240px] rounded-full bg-white/80 blur-3xl" />
        <div className="absolute right-0 top-20 h-[280px] w-[280px] rounded-full bg-neutral-900/5 blur-3xl" />
        <div className="absolute bottom-0 right-1/4 h-[220px] w-[220px] rounded-full bg-amber-100/30 blur-3xl" />
      </div>

      <Container className="relative z-10">
        <div className="grid items-center gap-14 lg:grid-cols-[1.08fr_0.92fr] lg:gap-10 xl:gap-16">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: "easeOut" }}
            className="max-w-3xl"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-200/80 bg-white/75 px-4 py-2 text-sm text-neutral-700 shadow-[0_10px_30px_rgba(17,17,17,0.04)] backdrop-blur-md">
              <span className="h-2 w-2 rounded-full bg-amber-500" />
              Courtage en prêt immobilier, rachat de crédits et assurance emprunteur
            </div>

            <h1 className="mt-6 text-4xl font-semibold leading-[0.98] tracking-[-0.04em] text-neutral-950 sm:text-5xl lg:text-6xl xl:text-[4.35rem]">
              Donnez à votre financement
              <span className="mt-2 block bg-gradient-to-r from-neutral-950 via-neutral-700 to-amber-700 bg-clip-text text-transparent">
                une stratégie plus claire,
              </span>
              <span className="block text-neutral-700">
                plus fluide, plus avantageuse.
              </span>
            </h1>

            <p className="mt-7 max-w-2xl text-base leading-8 text-neutral-600 md:text-lg">
              France Courtier vous accompagne à chaque étape de votre projet
              immobilier avec une approche humaine, rigoureuse et sur mesure pour
              rechercher les meilleures conditions de financement.
            </p>

            <div className="mt-10 flex flex-col gap-4 sm:flex-row">
              <Link
                href="/contact"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-neutral-950 px-6 py-3.5 text-sm font-medium text-white shadow-[0_16px_35px_rgba(17,17,17,0.12)] transition duration-300 hover:-translate-y-0.5 hover:bg-neutral-800"
              >
                Obtenir mon étude gratuite
                <ArrowRight size={16} />
              </Link>

              <a
                href="tel:+33628906130"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-black/10 bg-white/80 px-6 py-3.5 text-sm font-medium text-neutral-900 shadow-sm backdrop-blur transition duration-300 hover:-translate-y-0.5 hover:border-black/20"
              >
                <Phone size={16} />
                Être rappelé
              </a>
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-neutral-600">
              <div className="flex items-center gap-2">
                <Star size={16} className="text-amber-600" />
                {reviewsCount ? `${reviewsCount} avis Google` : "90+ avis clients"}
                {rating ? ` · ${rating.toFixed(1)}/5` : ""}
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

            {googleMapsUri ? (
              <div className="mt-4">
                <a
                  href={googleMapsUri}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 text-sm font-medium text-neutral-700 transition hover:text-neutral-950"
                >
                  Voir les avis sur Google
                  <ArrowRight size={14} />
                </a>
              </div>
            ) : null}
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.85, delay: 0.15, ease: "easeOut" }}
            className="relative mx-auto w-full max-w-[600px] lg:mx-0"
          >
            <div className="pointer-events-none absolute -left-10 top-10 h-28 w-28 rounded-full bg-white/80 blur-2xl" />
            <div className="pointer-events-none absolute -right-10 top-12 h-56 w-56 rounded-full bg-amber-200/30 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-10 right-8 h-40 w-40 rounded-full bg-neutral-900/5 blur-3xl" />

            <div className="relative isolate">
              <div className="absolute inset-x-[8%] -top-5 h-16 rounded-full bg-white/60 blur-2xl" />

              <div className="relative overflow-hidden rounded-[2.75rem]">
                <div className="relative h-[520px] w-full sm:h-[580px] lg:h-[620px]">
                  <Image
                    src="/images/hero/courtier.png"
                    alt="Conseillère France Courtier"
                    fill
                    priority
                    sizes="(max-width: 768px) 100vw, (max-width: 1280px) 46vw, 560px"
                    className="object-cover object-center"
                  />

                  <div className="pointer-events-none absolute inset-0 rounded-[2.75rem] bg-[radial-gradient(circle_at_20%_20%,rgba(255,255,255,0.22),transparent_30%),linear-gradient(to_top,rgba(0,0,0,0.26),rgba(0,0,0,0.05)_40%,rgba(255,255,255,0.08)_100%)]" />
                  <div className="pointer-events-none absolute inset-0 rounded-[2.75rem] ring-1 ring-white/20" />

                  <div className="pointer-events-none absolute inset-y-0 left-0 w-20 bg-gradient-to-r from-[#faf7f1]/70 via-white/10 to-transparent blur-md" />
                  <div className="pointer-events-none absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-[#faf7f1]/55 via-white/5 to-transparent blur-md" />
                  <div className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-white/18 to-transparent blur-md" />
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/18 to-transparent blur-md" />
                </div>

                <div className="pointer-events-none absolute inset-x-[7%] bottom-[-22px] h-16 rounded-full bg-black/10 blur-2xl" />
              </div>

              <div className="absolute -bottom-5 left-5 right-5 sm:left-8 sm:right-8">
                <div className="rounded-[1.6rem] border border-white/50 bg-white/72 p-5 shadow-[0_22px_55px_rgba(17,17,17,0.10)] backdrop-blur-xl">
                  <p className="text-xs font-medium uppercase tracking-[0.16em] text-neutral-500">
                    Accompagnement
                  </p>
                  <p className="mt-2 text-sm font-semibold leading-6 text-neutral-900 sm:text-[15px]">
                    Un suivi humain et réactif à chaque étape de votre projet
                  </p>
                </div>
              </div>

              <div className="absolute -left-4 top-6 hidden rounded-2xl border border-white/60 bg-white/70 px-4 py-3 shadow-[0_16px_40px_rgba(17,17,17,0.08)] backdrop-blur-xl sm:block">
                <p className="text-[11px] uppercase tracking-[0.16em] text-neutral-500">
                  Conseil
                </p>
                <p className="mt-1 text-sm font-semibold text-neutral-900">
                  Clair & stratégique
                </p>
              </div>
            </div>

            <div className="relative z-10 mt-12 grid gap-4 sm:grid-cols-3">
              {stats.map(({ icon: Icon, value, label, sublabel }, index) => (
                <motion.div
                  key={`${label}-${index}`}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.45,
                    delay: 0.3 + index * 0.08,
                    ease: "easeOut",
                  }}
                  className="rounded-[1.5rem] border border-white/55 bg-white/70 p-4 shadow-[0_14px_35px_rgba(17,17,17,0.06)] backdrop-blur-xl"
                >
                  <Icon size={18} className="text-amber-700" />

                  <p className="mt-3 text-lg font-semibold text-neutral-950">
                    {value}
                  </p>

                  <p className="mt-1 text-xs leading-5 text-neutral-500">
                    {label}
                  </p>

                  {sublabel ? (
                    <p className="mt-1 text-[11px] leading-5 text-neutral-400">
                      {sublabel}
                    </p>
                  ) : null}
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </Container>
    </section>
  );
}