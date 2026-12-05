"use client";

import Image from "next/image";
import React, {useEffect, useMemo, useRef, useState} from "react";
import {motion, useInView, useReducedMotion} from "framer-motion";
import {
  ArrowRight,
  Phone,
  ShieldCheck,
  Star,
  Clock3,
  Sparkles,
  BadgeCheck,
} from "lucide-react";

import Link from "next/link";

import Container from "@/components/layout/Container";
import WordReveal from "@/components/home/WordReveal";

type GoogleReviewsSummary = {
  ok?: boolean;
  userRatingCount?: number;
  rating?: number | null;
  googleMapsUri?: string | null;
};

type StatItem = {
  icon: typeof Star;
  value: React.ReactNode;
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

type AnimatedCounterProps = {
  value: number;
  suffix?: string;
  decimals?: number;
  className?: string;
  durationMs?: number;
};

function AnimatedCounter({
  value,
  suffix = "",
  decimals = 0,
  className,
  durationMs = 1400,
}: AnimatedCounterProps) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const hasAnimatedRef = useRef(false);

  const isInView = useInView(ref, {
    once: true,
    margin: "0px 0px -12% 0px",
  });

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const finalText = `${value.toFixed(decimals)}${suffix}`;

    if (!isInView) {
      node.textContent = `${(0).toFixed(decimals)}${suffix}`;
      return;
    }

    if (hasAnimatedRef.current) {
      node.textContent = finalText;
      return;
    }

    let startTime: number | null = null;

    const step = (timestamp: number) => {
      if (startTime === null) {
        startTime = timestamp;
      }

      const elapsed = timestamp - startTime;
      const progress = Math.min(elapsed / durationMs, 1);
      const eased = 1 - Math.pow(1 - progress, 3);

      const current = value * eased;
      node.textContent = `${current.toFixed(decimals)}${suffix}`;

      if (progress < 1) {
        rafRef.current = window.requestAnimationFrame(step);
      } else {
        node.textContent = finalText;
        hasAnimatedRef.current = true;
      }
    };

    node.textContent = `${(0).toFixed(decimals)}${suffix}`;
    rafRef.current = window.requestAnimationFrame(step);

    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, [decimals, durationMs, isInView, suffix, value]);

  return (
    <span ref={ref} className={className}>
      0{suffix}
    </span>
  );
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

  const statAccents = [
    "from-amber-400 to-orange-500",
    "from-emerald-400 to-teal-500",
    "from-sky-400 to-indigo-500",
  ];

  const stats = useMemo<StatItem[]>(
    () => [
      {
        icon: Star,
        value:
          reviewsCount !== null ? (
            <AnimatedCounter value={reviewsCount} suffix="+" />
          ) : (
            "90+"
          ),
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
    [rating, reviewsCount]
  );

  const fadeUp = {
    initial: {opacity: 0, y: 28},
    animate: {opacity: 1, y: 0},
    transition: {duration: 0.8, ease: [0.22, 1, 0.36, 1] as const},
  };

  const fadeRight = {
    initial: {opacity: 0, x: 36},
    animate: {opacity: 1, x: 0},
    transition: {duration: 0.95, delay: 0.08, ease: [0.22, 1, 0.36, 1] as const},
  };

  return (
    <section className="relative overflow-hidden bg-[linear-gradient(180deg,#ffffff_0%,#fcf8f1_42%,#f5efe4_100%)] py-20 md:py-28 lg:py-32 xl:py-36">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(195,153,68,0.18),transparent_32%)]" />
        <div className="absolute left-[-10rem] top-16 h-[26rem] w-[26rem] rounded-full bg-white/80 blur-3xl" />
        <div className="animate-float-slow absolute right-[-8rem] top-8 h-[26rem] w-[26rem] rounded-full bg-amber-200/60 blur-3xl" />
        <div className="animate-float-slower absolute left-1/3 top-1/2 h-72 w-72 rounded-full bg-rose-200/35 blur-3xl" />
        <div className="animate-float-slow absolute bottom-10 right-1/4 h-64 w-64 rounded-full bg-sky-200/30 blur-3xl" />
        <div className="absolute bottom-[-9rem] left-1/2 h-[24rem] w-[24rem] -translate-x-1/2 rounded-full bg-black/5 blur-3xl" />

        <motion.div
          aria-hidden="true"
          animate={
            shouldReduceMotion
              ? undefined
              : {
                  opacity: [0.3, 0.5, 0.3],
                  scale: [1, 1.06, 1],
                }
          }
          transition={{
            duration: 10,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="absolute inset-x-0 top-0 h-[38rem] bg-[radial-gradient(circle_at_50%_12%,rgba(255,255,255,0.95),transparent_45%)]"
        />

        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.72),transparent_16%,transparent_84%,rgba(255,255,255,0.55))]" />
      </div>

      <Container className="relative z-10">
        <div className="grid items-center gap-14 lg:grid-cols-[1.02fr_0.98fr] lg:gap-10 xl:gap-16">
          <motion.div {...fadeUp} className="max-w-3xl">
            <motion.div
              initial={{opacity: 0, y: 10, scale: 0.98}}
              animate={{opacity: 1, y: 0, scale: 1}}
              transition={{duration: 0.65, delay: 0.04, ease: "easeOut"}}
              className="inline-flex items-center gap-2.5 rounded-full border border-amber-200/70 bg-white/75 px-4 py-2.5 text-sm text-neutral-700 shadow-[0_12px_35px_rgba(15,23,42,0.06)] backdrop-blur-xl"
            >
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-amber-100 text-amber-700">
                <Sparkles size={12} />
              </span>

              <span>
                Courtage premium en prêt immobilier, rachat de crédits et assurance
                emprunteur
              </span>
            </motion.div>

            <h1 className="mt-7 text-[3.2rem] font-semibold leading-[0.92] tracking-[-0.06em] text-neutral-950 sm:text-[4.3rem] lg:text-[5.15rem] xl:text-[5.7rem]">
              <WordReveal text="Transformez votre" />
              <span className="mt-2 block">
                <WordReveal
                  text="financement en décision"
                  className="text-gradient-animated"
                  delay={0.2}
                />
              </span>
              <span className="block text-neutral-700">
                <WordReveal text="claire, élégante et maîtrisée." delay={0.5} />
              </span>
            </h1>

            <p className="mt-7 max-w-2xl text-base leading-8 text-neutral-600 md:text-lg">
              France Courtier vous accompagne avec exigence, réactivité et
              précision pour structurer votre projet immobilier et négocier les
              meilleures conditions selon votre profil.
            </p>

            <div className="mt-10 flex flex-col gap-4 sm:flex-row">
              <Link
                href="/devis"
                className="btn-shine group inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-neutral-950 via-neutral-800 to-amber-800 px-7 py-3.5 text-sm font-semibold text-white shadow-[0_18px_45px_rgba(180,83,9,0.28)] transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_22px_55px_rgba(180,83,9,0.38)]"
              >
                Obtenir mon étude gratuite
                <ArrowRight
                  size={16}
                  className="transition-transform duration-300 group-hover:translate-x-0.5"
                />
              </Link>

              <a
                href="tel:+33628906130"
                className="group inline-flex items-center justify-center gap-2 rounded-full border border-black/10 bg-white/70 px-6 py-3.5 text-sm font-medium text-neutral-900 shadow-[0_10px_30px_rgba(15,23,42,0.05)] backdrop-blur-xl transition duration-300 hover:-translate-y-0.5 hover:border-black/20 hover:bg-white"
              >
                <Phone
                  size={16}
                  className="transition-transform duration-300 group-hover:scale-110"
                />
                Être rappelé
              </a>
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-3 text-sm text-neutral-700 [&>div]:rounded-full [&>div]:border [&>div]:border-white/70 [&>div]:bg-white/70 [&>div]:px-4 [&>div]:py-2 [&>div]:shadow-sm [&>div]:backdrop-blur">
              <div className="flex items-center gap-2">
                <Star size={16} className="text-amber-600" />
                <span>
                  {reviewsCount !== null ? (
                    <>
                      <AnimatedCounter value={reviewsCount} suffix="+" /> avis Google
                    </>
                  ) : (
                    "90+ avis clients"
                  )}
                  {rating ? ` · ${rating.toFixed(1)}/5` : ""}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <Clock3 size={16} className="text-emerald-600" />
                Réponse rapide
              </div>

              <div className="flex items-center gap-2">
                <ShieldCheck size={16} className="text-sky-600" />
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
            {...fadeRight}
            className="relative mx-auto w-full max-w-[690px] lg:mx-0"
          >
            <motion.div
              aria-hidden="true"
              animate={
                shouldReduceMotion
                  ? undefined
                  : {
                      opacity: [0.25, 0.45, 0.25],
                      scale: [1, 1.05, 1],
                    }
              }
              transition={{
                duration: 6.8,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="pointer-events-none absolute -right-10 top-8 h-64 w-64 rounded-full bg-amber-200/35 blur-3xl"
            />

            <motion.div
              aria-hidden="true"
              animate={
                shouldReduceMotion
                  ? undefined
                  : {
                      opacity: [0.16, 0.35, 0.16],
                      x: [0, 16, 0],
                      y: [0, -10, 0],
                    }
              }
              transition={{
                duration: 8,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="pointer-events-none absolute -left-6 top-16 h-28 w-28 rounded-full bg-white blur-2xl"
            />

            <div className="relative isolate">
              <motion.div
                animate={
                  shouldReduceMotion
                    ? undefined
                    : {
                        y: [0, -10, 0],
                        rotate: [0, -0.6, 0],
                      }
                }
                transition={{
                  duration: 6.5,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className="relative"
              >
                <div className="relative overflow-hidden rounded-[2.8rem] shadow-[0_34px_90px_rgba(17,17,17,0.16)]">
                  <div className="relative h-[540px] w-full sm:h-[600px] lg:h-[650px] xl:h-[700px]">
                    <Image
                      src="/images/hero/courtier.png"
                      alt="Conseillère France Courtier"
                      fill
                      priority
                      quality={75}
                      sizes="(max-width: 640px) 92vw, (max-width: 1024px) 78vw, (max-width: 1280px) 46vw, 640px"
                      className="object-cover object-[68%_center] [image-rendering:-webkit-optimize-contrast]"
                    />

                    <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(255,255,255,0.06)_0%,rgba(255,255,255,0.00)_26%,rgba(0,0,0,0.03)_72%,rgba(0,0,0,0.14)_100%)]" />

                    <motion.div
                      aria-hidden="true"
                      animate={
                        shouldReduceMotion
                          ? undefined
                          : {
                              x: ["-120%", "135%"],
                            }
                      }
                      transition={{
                        duration: 5.4,
                        repeat: Infinity,
                        repeatDelay: 2.4,
                        ease: "easeInOut",
                      }}
                      className="pointer-events-none absolute inset-y-0 w-[34%] skew-x-[-16deg] bg-[linear-gradient(to_right,transparent,rgba(255,255,255,0.20),transparent)] blur-xl"
                    />
                  </div>
                </div>

                <div className="pointer-events-none absolute inset-x-[12%] bottom-[-24px] h-14 rounded-full bg-black/15 blur-2xl" />
              </motion.div>

              <motion.div
                initial={{opacity: 0, y: 14}}
                animate={
                  shouldReduceMotion ? {opacity: 1, y: 0} : {opacity: 1, y: [0, -8, 0]}
                }
                transition={{
                  opacity: {duration: 0.7, delay: 0.35},
                  y: {duration: 5, delay: 0.35, repeat: Infinity, ease: "easeInOut"},
                }}
                className="absolute -left-4 top-7 hidden sm:block"
              >
                <div className="rounded-[1.35rem] border border-white/65 bg-white/75 px-5 py-4 shadow-[0_18px_45px_rgba(17,17,17,0.09)] backdrop-blur-xl">
                  <div className="flex items-center gap-2">
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-amber-400 to-orange-500 text-white">
                      <BadgeCheck size={15} />
                    </span>

                    <div>
                      <p className="text-[11px] uppercase tracking-[0.16em] text-neutral-500">
                        Conseil
                      </p>
                      <p className="mt-0.5 text-sm font-semibold text-neutral-900">
                        Précis & stratégique
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>

              <motion.div
                initial={{opacity: 0, y: 16}}
                animate={{opacity: 1, y: 0}}
                transition={{duration: 0.7, delay: 0.5, ease: "easeOut"}}
                className="absolute -bottom-6 left-5 right-5 sm:left-8 sm:right-8"
              >
                <div className="rounded-[1.7rem] border border-white/60 bg-white/78 p-5 shadow-[0_22px_60px_rgba(17,17,17,0.10)] backdrop-blur-xl">
                  <p className="text-xs font-medium uppercase tracking-[0.16em] text-neutral-500">
                    Accompagnement
                  </p>
                  <p className="mt-2 text-sm font-semibold leading-6 text-neutral-900 sm:text-[15px]">
                    Un suivi humain, rapide et structuré pour avancer avec plus de
                    sérénité à chaque étape.
                  </p>
                </div>
              </motion.div>
            </div>

            <div className="relative z-10 mt-16 grid gap-4 sm:grid-cols-3">
              {stats.map(({icon: Icon, value, label, sublabel}, index) => (
                <motion.div
                  key={`${label}-${index}`}
                  initial={{opacity: 0, y: 18}}
                  animate={{opacity: 1, y: 0}}
                  transition={{
                    duration: 0.55,
                    delay: 0.34 + index * 0.08,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  whileHover={
                    shouldReduceMotion
                      ? undefined
                      : {
                          y: -6,
                          scale: 1.015,
                        }
                  }
                  className="group relative overflow-hidden rounded-[1.6rem] border border-white/60 bg-white/70 p-4 shadow-[0_16px_38px_rgba(17,17,17,0.07)] backdrop-blur-xl"
                >
                  <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(135deg,rgba(255,255,255,0.22),transparent_45%,rgba(214,179,92,0.10))] opacity-0 transition duration-500 group-hover:opacity-100" />

                  <div className={`relative flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br ${statAccents[index]} text-white shadow-lg transition duration-500 group-hover:rotate-6 group-hover:scale-110`}>
                    <Icon size={18} />
                  </div>

                  <p className="relative mt-3 text-lg font-semibold text-neutral-950">
                    {value}
                  </p>

                  <p className="relative mt-1 text-xs leading-5 text-neutral-500">
                    {label}
                  </p>

                  {sublabel ? (
                    <p className="relative mt-1 text-[11px] leading-5 text-neutral-400">
                      {sublabel}
                    </p>
                  ) : null}
                </motion.div>
              ))}
            </div>

            {rating ? (
              <motion.div
                initial={{opacity: 0, scale: 0.96}}
                animate={
                  shouldReduceMotion ? {opacity: 1, scale: 1} : {opacity: 1, scale: 1, y: [0, 8, 0]}
                }
                transition={{
                  opacity: {duration: 0.6, delay: 0.72},
                  scale: {duration: 0.6, delay: 0.72},
                  y: {duration: 6, delay: 0.72, repeat: Infinity, ease: "easeInOut"},
                }}
                className="absolute -right-2 top-[46%] hidden xl:block"
              >
                <div className="rounded-[1.4rem] border border-white/60 bg-white/78 px-4 py-3 shadow-[0_16px_45px_rgba(17,17,17,0.09)] backdrop-blur-xl">
                  <p className="text-[10px] uppercase tracking-[0.16em] text-neutral-500">
                    Satisfaction
                  </p>
                  <p className="mt-1 text-lg font-semibold text-neutral-950">
                    <AnimatedCounter value={rating} decimals={1} suffix="/5" />
                  </p>
                </div>
              </motion.div>
            ) : null}
          </motion.div>
        </div>
      </Container>
    </section>
  );
}