"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight, Quote, Star } from "lucide-react";
import { useLocale } from "next-intl";

import Container from "@/components/layout/Container";

type Review = {
  author: string;
  authorPhoto: string | null;
  authorUri: string | null;
  rating: number;
  text: string;
  relativePublishTimeDescription: string;
  publishTime: string | null;
};

type ReviewsResponse = {
  name: string;
  rating: number | null;
  userRatingCount: number;
  googleMapsUri: string | null;
  reviews: Review[];
};

const copy = {
  fr: {
    eyebrow: "Testimonials",
    title: "Quelques avis clients",
    subtitle:
      "Des retours authentiques publiés sur Google pour refléter la qualité de notre accompagnement.",
    companyFallback:
      "Courtier en prêts immobiliers, regroupement de crédits et assurance emprunteur",
    cta: "Voir tous les avis",
    loading: "Chargement des avis...",
    emptyTitle: "Les avis seront bientôt affichés ici",
    emptyText:
      "Nous préparons actuellement l’intégration des avis Google sur cette section.",
    countSuffix: "avis Google",
  },
  en: {
    eyebrow: "Testimonials",
    title: "What our clients say",
    subtitle:
      "Authentic Google reviews that reflect the quality of our support and guidance.",
    companyFallback:
      "Mortgage brokerage, loan consolidation and borrower insurance",
    cta: "See all reviews",
    loading: "Loading reviews...",
    emptyTitle: "Reviews will appear here soon",
    emptyText:
      "We are currently preparing the Google reviews integration for this section.",
    countSuffix: "Google reviews",
  },
  es: {
    eyebrow: "Testimonios",
    title: "Algunas opiniones de clientes",
    subtitle:
      "Reseñas auténticas publicadas en Google para reflejar la calidad de nuestro acompañamiento.",
    companyFallback:
      "Corretaje hipotecario, reunificación de créditos y seguro del prestatario",
    cta: "Ver todas las reseñas",
    loading: "Cargando reseñas...",
    emptyTitle: "Las reseñas aparecerán aquí pronto",
    emptyText:
      "Estamos preparando la integración de reseñas de Google para esta sección.",
    countSuffix: "reseñas de Google",
  },
} as const;

function Stars({ value }: { value: number }) {
  const rounded = Math.max(0, Math.min(5, Math.round(value)));

  return (
    <div className="flex items-center gap-1 text-[#d4a63f]">
      {Array.from({ length: 5 }).map((_, index) => (
        <Star
          key={index}
          className={`h-4 w-4 ${index < rounded ? "fill-current" : "fill-transparent opacity-25"}`}
        />
      ))}
    </div>
  );
}

function ReviewSkeletonCard() {
  return (
    <div className="min-w-[300px] max-w-[340px] flex-1 rounded-[30px] border border-white/10 bg-[#262629] p-6">
      <div className="flex items-center gap-3">
        <div className="h-11 w-11 animate-pulse rounded-full bg-white/10" />
        <div className="flex-1">
          <div className="h-4 w-32 animate-pulse rounded-full bg-white/10" />
          <div className="mt-2 h-3 w-20 animate-pulse rounded-full bg-white/10" />
        </div>
      </div>

      <div className="mt-5 h-4 w-24 animate-pulse rounded-full bg-white/10" />

      <div className="mt-5 space-y-2">
        <div className="h-3 w-full animate-pulse rounded-full bg-white/10" />
        <div className="h-3 w-[92%] animate-pulse rounded-full bg-white/10" />
        <div className="h-3 w-[78%] animate-pulse rounded-full bg-white/10" />
        <div className="h-3 w-[60%] animate-pulse rounded-full bg-white/10" />
      </div>
    </div>
  );
}

export default function TestimonialsSection() {
  const locale = useLocale() as keyof typeof copy;
  const t = copy[locale] ?? copy.fr;

  const [data, setData] = useState<ReviewsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [isPaused, setIsPaused] = useState(false);

  const trackRef = useRef<HTMLDivElement | null>(null);
  const animationRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number | null>(null);

  useEffect(() => {
    let active = true;

    async function fetchReviews() {
      try {
        const response = await fetch("/api/google-reviews", {
          method: "GET",
          cache: "no-store",
        });

        const rawText = await response.text();
        const json = rawText ? JSON.parse(rawText) : null;

        if (!active) return;

        if (response.ok) {
          setData(json as ReviewsResponse);
        } else {
          console.error("Google reviews error:", {
            status: response.status,
            statusText: response.statusText,
            body: json,
            rawText,
          });
          setData(null);
        }
      } catch (error) {
        console.error("Failed to load Google reviews:", error);
        if (active) setData(null);
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchReviews();

    return () => {
      active = false;
    };
  }, []);

  const displayedReviews = useMemo(() => data?.reviews?.slice(0, 5) ?? [], [data]);
  const loopedReviews = useMemo(
    () => [...displayedReviews, ...displayedReviews],
    [displayedReviews]
  );

  useEffect(() => {
    const container = trackRef.current;

    if (!container || loading || displayedReviews.length <= 1) return;

    const speed = 28;

    const step = (timestamp: number) => {
      if (!container) return;

      if (lastTimeRef.current == null) {
        lastTimeRef.current = timestamp;
      }

      const delta = (timestamp - lastTimeRef.current) / 1000;
      lastTimeRef.current = timestamp;

      if (!isPaused) {
        container.scrollLeft += speed * delta;

        const resetPoint = container.scrollWidth / 2;
        if (container.scrollLeft >= resetPoint) {
          container.scrollLeft -= resetPoint;
        }
      }

      animationRef.current = window.requestAnimationFrame(step);
    };

    animationRef.current = window.requestAnimationFrame(step);

    return () => {
      if (animationRef.current) {
        window.cancelAnimationFrame(animationRef.current);
      }
      animationRef.current = null;
      lastTimeRef.current = null;
    };
  }, [displayedReviews.length, isPaused, loading]);

  return (
    <section className="relative overflow-hidden py-20 md:py-24">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-1/2 top-8 h-56 w-56 -translate-x-1/2 rounded-full bg-amber-100/35 blur-3xl" />
        <div className="absolute right-0 top-16 h-72 w-72 rounded-full bg-neutral-900/5 blur-3xl" />
      </div>

      <Container className="relative z-10">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-sm font-medium uppercase tracking-[0.24em] text-[#9c7b3d]">
            {t.eyebrow}
          </p>

          <h2 className="mt-4 text-4xl font-semibold tracking-[-0.04em] text-neutral-950 md:text-6xl">
            {t.title}
          </h2>

          <div className="mx-auto mt-4 h-[6px] w-44 rounded-full bg-neutral-950" />

          <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-neutral-600 md:text-lg">
            {t.subtitle}
          </p>
        </div>

        <div className="mt-14 grid gap-6 xl:grid-cols-[320px_minmax(0,1fr)]">
          <motion.aside
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.35 }}
            transition={{ duration: 0.45, ease: "easeOut" }}
            className="rounded-[30px] border border-black/5 bg-white/80 p-7 shadow-[0_20px_60px_rgba(17,17,17,0.06)] backdrop-blur-xl"
          >
            <div className="flex items-start gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#1f2329] text-lg font-semibold text-white shadow-sm">
                FC
              </div>

              <div>
                <p className="text-xl font-semibold tracking-[-0.02em] text-neutral-950">
                  {data?.name ?? "France Courtier"}
                </p>
                <p className="mt-1 text-sm leading-6 text-neutral-600">
                  {t.companyFallback}
                </p>
              </div>
            </div>

            {loading ? (
              <p className="mt-6 text-sm text-neutral-500">{t.loading}</p>
            ) : (
              <>
                <div className="mt-6 flex items-center gap-3">
                  <Stars value={data?.rating ?? 0} />
                  <span className="text-lg font-semibold text-neutral-950">
                    {data?.rating ? data.rating.toFixed(1) : "-"}
                  </span>
                </div>

                <p className="mt-2 text-sm text-neutral-600">
                  {data?.userRatingCount ?? 0} {t.countSuffix}
                </p>

                {data?.googleMapsUri ? (
                  <a
                    href={data.googleMapsUri}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-[#4b83ea] px-5 py-3 text-sm font-medium text-white shadow-[0_12px_30px_rgba(75,131,234,0.25)] transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_38px_rgba(75,131,234,0.28)]"
                  >
                    {t.cta}
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                ) : null}
              </>
            )}
          </motion.aside>

          <div className="relative">
            <div className="pointer-events-none absolute inset-y-0 left-0 z-10 hidden w-10 bg-gradient-to-r from-[#f8f7f5] to-transparent xl:block" />
            <div className="pointer-events-none absolute inset-y-0 right-0 z-10 hidden w-10 bg-gradient-to-l from-[#f8f7f5] to-transparent xl:block" />

            {loading ? (
              <div className="flex gap-6 overflow-x-auto pb-4 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                <ReviewSkeletonCard />
                <ReviewSkeletonCard />
                <ReviewSkeletonCard />
              </div>
            ) : displayedReviews.length > 0 ? (
              <div
                ref={trackRef}
                className="flex gap-6 overflow-x-auto pb-4 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                onMouseEnter={() => setIsPaused(true)}
                onMouseLeave={() => setIsPaused(false)}
                onTouchStart={() => setIsPaused(true)}
                onTouchEnd={() => setIsPaused(false)}
              >
                {loopedReviews.map((review, index) => (
                  <motion.article
                    key={`${review.author}-${index}`}
                    initial={{ opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{
                      duration: 0.45,
                      delay: index * 0.05,
                      ease: "easeOut",
                    }}
                    className="group relative min-w-[300px] max-w-[340px] flex-1 overflow-hidden rounded-[30px] bg-[#2a2a2d] p-6 text-white shadow-[0_20px_50px_rgba(17,17,17,0.08)] transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_28px_60px_rgba(17,17,17,0.16)]"
                  >
                    <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(251,191,36,0.12),transparent_30%)] opacity-80" />

                    <div className="relative z-10">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex min-w-0 items-center gap-3">
                          {review.authorPhoto ? (
                            <img
                              src={review.authorPhoto}
                              alt={review.author}
                              className="h-11 w-11 rounded-full object-cover"
                              loading="lazy"
                              referrerPolicy="no-referrer"
                            />
                          ) : (
                            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#f08a24] text-sm font-semibold text-white">
                              {review.author.charAt(0).toUpperCase()}
                            </div>
                          )}

                          <div className="min-w-0">
                            <p className="truncate text-lg font-semibold">
                              {review.author}
                            </p>
                            <p className="text-sm text-white/55">
                              {review.relativePublishTimeDescription}
                            </p>
                          </div>
                        </div>

                        <Quote className="h-5 w-5 shrink-0 text-white/25" />
                      </div>

                      <div className="mt-5">
                        <Stars value={review.rating} />
                      </div>

                      <p className="mt-5 line-clamp-6 text-base leading-8 text-white/92">
                        {review.text}
                      </p>
                    </div>
                  </motion.article>
                ))}
              </div>
            ) : (
              <div className="rounded-[30px] border border-black/5 bg-white/80 p-8 text-center shadow-[0_20px_60px_rgba(17,17,17,0.06)]">
                <h3 className="text-xl font-semibold tracking-[-0.02em] text-neutral-950">
                  {t.emptyTitle}
                </h3>
                <p className="mx-auto mt-3 max-w-2xl text-neutral-600">
                  {t.emptyText}
                </p>
              </div>
            )}
          </div>
        </div>
      </Container>
    </section>
  );
}