"use client";

import Image from "next/image";
import {useEffect, useMemo, useState} from "react";
import {motion, useReducedMotion} from "framer-motion";
import {
  ArrowRight,
  Phone,
  ShieldCheck,
  Star,
  Clock3,
  Sparkles,
} from "lucide-react";

import Container from "@/components/layout/Container";
import {Link} from "@/i18n/navigation";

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

  const shouldReduceMotion = useReducedMotion();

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

  const fadeUp = {
    initial: {opacity: 0, y: 28},
    animate: {opacity: 1, y: 0},
    transition: {duration: 0.75, ease: [0.22, 1, 0.36, 1] as const},
  };

  const fadeLeft = {
    initial: {opacity: 0, x: 36},
    animate: {opacity: 1, x: 0},
    transition: {duration: 0.9, delay: 0.1, ease: [0.22, 1, 0.36, 1] as const},
  };

  return (
    <section className="relative overflow-hidden bg-[linear-gradient(to_bottom,#ffffff_0%,#fdfaf4_48%,#f8f4ec_100%)] py-20 md:py-28 lg:py-32 xl:py-36">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute inset-x-0 top-0 h-[560px] bg-[radial-gradient(circle_at_50%_18%,rgba(214,179,92,0.22),transparent_42%)]" />
        <div className="absolute left-[-7rem] top-32 h-[18rem] w-[18rem] rounded-full bg-white/90 blur-3xl" />
        <div className="absolute right-[-3rem] top-24 h-[20rem] w-[20rem] rounded-full bg-amber-100/50 blur-3xl" />
        <div className="absolute bottom-[-5rem] left-1/3 h-[16rem] w-[16rem] rounded-full bg-neutral-950/5 blur-3xl" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.55),transparent_16%,transparent_84%,rgba(255,255,255,0.45))]" />
      </div>

      <Container className="relative z-10">
        <div className="grid items-center gap-16 lg:grid-cols-[1.04fr_0.96fr] lg:gap-10 xl:gap-16">
          <motion.div {...fadeUp} className="max-w-3xl">
            <motion.div
              initial={{opacity: 0, scale: 0.96}}
              animate={{opacity: 1, scale: 1}}
              transition={{duration: 0.6, delay: 0.05, ease: "easeOut"}}
              className="inline-flex items-center gap-2.5 rounded-full border border-amber-200/80 bg-white/80 px-4 py-2.5 text-sm text-neutral-700 shadow-[0_10px_35px_rgba(15,23,42,0.05)] backdrop-blur-xl"
            >
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-amber-100 text-amber-700">
                <Sparkles size={12} />
              </span>
              <span>
                Courtage en prêt immobilier, rachat de crédits et assurance
                emprunteur
              </span>
            </motion.div>

            <h1 className="mt-7 text-[3.15rem] font-semibold leading-[0.94] tracking-[-0.055em] text-neutral-950 sm:text-[4.2rem] lg:text-[5rem] xl:text-[5.5rem]">
              Donnez à votre financement
              <span className="mt-2 block bg-[linear-gradient(135deg,#111111_0%,#5f534b_48%,#a45c2f_100%)] bg-clip-text text-transparent">
                une stratégie plus claire,
              </span>
              <span className="block text-neutral-700">
                plus fluide, plus avantageuse.
              </span>
            </h1>

            <p className="mt-7 max-w-2xl text-base leading-8 text-neutral-600 md:text-lg md:leading-8">
              France Courtier vous accompagne à chaque étape de votre projet
              immobilier avec une approche humaine, rigoureuse et sur mesure pour
              rechercher les meilleures conditions de financement.
            </p>

            <div className="mt-10 flex flex-col gap-4 sm:flex-row">
              <Link
                href="/devis"
                className="group inline-flex items-center justify-center gap-2 rounded-full bg-neutral-950 px-6 py-3.5 text-sm font-medium text-white shadow-[0_18px_40px_rgba(17,17,17,0.14)] transition duration-300 hover:-translate-y-0.5 hover:bg-neutral-800"
              >
                Obtenir mon étude gratuite
                <ArrowRight
                  size={16}
                  className="transition-transform duration-300 group-hover:translate-x-0.5"
                />
              </Link>

              <a
                href="tel:+33628906130"
                className="group inline-flex items-center justify-center gap-2 rounded-full border border-black/10 bg-white/80 px-6 py-3.5 text-sm font-medium text-neutral-900 shadow-[0_10px_30px_rgba(15,23,42,0.05)] backdrop-blur-xl transition duration-300 hover:-translate-y-0.5 hover:border-black/20 hover:bg-white"
              >
                <Phone
                  size={16}
                  className="transition-transform duration-300 group-hover:scale-110"
                />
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
                  className="group inline-flex items-center gap-2 text-sm font-medium text-neutral-700 transition hover:text-neutral-950"
                >
                  Voir les avis sur Google
                  <ArrowRight
                    size={14}
                    className="transition-transform duration-300 group-hover:translate-x-0.5"
                  />
                </a>
              </div>
            ) : null}
          </motion.div>

          <motion.div
            {...fadeLeft}
            className="relative mx-auto w-full max-w-[660px] lg:mx-0"
          >
            <motion.div
              aria-hidden="true"
              animate={
                shouldReduceMotion
                  ? undefined
                  : {
                      opacity: [0.55, 0.8, 0.55],
                      scale: [1, 1.04, 1],
                    }
              }
              transition={{
                duration: 6.5,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="pointer-events-none absolute -right-8 top-10 h-56 w-56 rounded-full bg-amber-200/35 blur-3xl"
            />

            <motion.div
              aria-hidden="true"
              animate={
                shouldReduceMotion
                  ? undefined
                  : {
                      opacity: [0.2, 0.35, 0.2],
                      x: [0, 14, 0],
                      y: [0, -8, 0],
                    }
              }
              transition={{
                duration: 7.5,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="pointer-events-none absolute -left-6 top-12 h-28 w-28 rounded-full bg-white blur-2xl"
            />

            <div className="relative isolate">
              <motion.div
                animate={
                  shouldReduceMotion
                    ? undefined
                    : {
                        y: [0, -8, 0],
                      }
                }
                transition={{
                  duration: 5.8,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className="relative overflow-hidden rounded-[2.75rem] border border-white/60 bg-white/55 p-2 shadow-[0_30px_80px_rgba(17,17,17,0.12)] backdrop-blur-xl"
              >
                <div className="relative overflow-hidden rounded-[2.2rem] bg-neutral-100">
                  <div className="relative h-[520px] w-full sm:h-[580px] lg:h-[640px] xl:h-[680px]">
                    <Image
                      src="/images/hero/courtier.png"
                      alt="Conseillère France Courtier"
                      fill
                      priority
                      quality={100}
                      sizes="(max-width: 640px) 92vw, (max-width: 1024px) 78vw, (max-width: 1280px) 46vw, 620px"
                      className="object-cover object-[68%_center] [image-rendering:-webkit-optimize-contrast]"
                    />

                    <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(255,255,255,0.10)_0%,rgba(255,255,255,0.00)_20%,rgba(0,0,0,0.02)_72%,rgba(0,0,0,0.10)_100%)]" />
                    <div className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-white/25" />

                    <motion.div
                      aria-hidden="true"
                      animate={
                        shouldReduceMotion
                          ? undefined
                          : {
                              x: ["-120%", "140%"],
                            }
                      }
                      transition={{
                        duration: 4.8,
                        repeat: Infinity,
                        repeatDelay: 2.2,
                        ease: "easeInOut",
                      }}
                      className="pointer-events-none absolute inset-y-0 w-[38%] skew-x-[-18deg] bg-[linear-gradient(to_right,transparent,rgba(255,255,255,0.22),transparent)] blur-xl"
                    />
                  </div>
                </div>

                <div className="pointer-events-none absolute inset-x-[10%] bottom-[-22px] h-14 rounded-full bg-black/12 blur-2xl" />
              </motion.div>

              <motion.div
                initial={{opacity: 0, y: 16}}
                animate={{opacity: 1, y: 0}}
                transition={{duration: 0.7, delay: 0.4, ease: "easeOut"}}
                className="absolute -left-4 top-6 hidden sm:block"
              >
                <div className="rounded-[1.4rem] border border-white/70 bg-white/78 px-5 py-4 shadow-[0_18px_45px_rgba(17,17,17,0.08)] backdrop-blur-xl">
                  <p className="text-[11px] uppercase tracking-[0.16em] text-neutral-500">
                    Conseil
                  </p>
                  <p className="mt-1.5 text-sm font-semibold text-neutral-900">
                    Clair & stratégique
                  </p>
                </div>
              </motion.div>

              <motion.div
                initial={{opacity: 0, y: 16}}
                animate={{opacity: 1, y: 0}}
                transition={{duration: 0.7, delay: 0.52, ease: "easeOut"}}
                className="absolute -bottom-5 left-5 right-5 sm:left-8 sm:right-8"
              >
                <div className="rounded-[1.65rem] border border-white/60 bg-white/76 p-5 shadow-[0_22px_55px_rgba(17,17,17,0.10)] backdrop-blur-xl">
                  <p className="text-xs font-medium uppercase tracking-[0.16em] text-neutral-500">
                    Accompagnement
                  </p>
                  <p className="mt-2 text-sm font-semibold leading-6 text-neutral-900 sm:text-[15px]">
                    Un suivi humain, réactif et structuré à chaque étape de votre
                    projet.
                  </p>
                </div>
              </motion.div>
            </div>

            <div className="relative z-10 mt-14 grid gap-4 sm:grid-cols-3">
              {stats.map(({icon: Icon, value, label, sublabel}, index) => (
                <motion.div
                  key={`${label}-${index}`}
                  initial={{opacity: 0, y: 18}}
                  animate={{opacity: 1, y: 0}}
                  transition={{
                    duration: 0.5,
                    delay: 0.35 + index * 0.08,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  whileHover={
                    shouldReduceMotion
                      ? undefined
                      : {
                          y: -4,
                          scale: 1.01,
                        }
                  }
                  className="rounded-[1.5rem] border border-white/60 bg-white/72 p-4 shadow-[0_16px_38px_rgba(17,17,17,0.06)] backdrop-blur-xl"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-amber-50 text-amber-700 ring-1 ring-amber-100">
                    <Icon size={18} />
                  </div>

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