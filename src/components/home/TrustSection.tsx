"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Clock3, ShieldCheck, Star } from "lucide-react";

import Container from "@/components/layout/Container";

type GoogleReviewsSummary = {
  userRatingCount?: number;
  rating?: number | null;
};

type TrustItem = {
  value: string;
  label: string;
  description: string;
  icon: typeof Star;
  accent?: "gold" | "dark";
};

export default function TrustSection() {
  const [reviewsCount, setReviewsCount] = useState<number | null>(null);
  const [rating, setRating] = useState<number | null>(null);

  useEffect(() => {
    let active = true;

    async function loadGoogleSummary() {
      try {
        const response = await fetch("/api/google-reviews", {
          method: "GET",
          cache: "no-store",
        });

        const rawText = await response.text();
        const data: GoogleReviewsSummary | null = rawText
          ? (JSON.parse(rawText) as GoogleReviewsSummary)
          : null;

        if (!active || !response.ok || !data) return;

        setReviewsCount(
          typeof data.userRatingCount === "number" ? data.userRatingCount : null
        );
        setRating(typeof data.rating === "number" ? data.rating : null);
      } catch {
        if (!active) return;
        setReviewsCount(null);
        setRating(null);
      }
    }

    loadGoogleSummary();

    return () => {
      active = false;
    };
  }, []);

  const trustItems = useMemo<TrustItem[]>(
    () => [
      {
        value: reviewsCount ? `${reviewsCount}+` : "90+",
        label: "avis clients",
        description: rating
          ? `Une réputation confirmée par nos clients avec une note Google de ${rating.toFixed(
              1
            )}/5 et des retours positifs constants.`
          : "Une relation de confiance construite avec des retours positifs et constants.",
        icon: Star,
        accent: "gold",
      },
      {
        value: "48h",
        label: "pour une première étude",
        description:
          "Une prise en charge rapide pour faire avancer votre projet sans perte de temps.",
        icon: Clock3,
        accent: "dark",
      },
      {
        value: "Sur mesure",
        label: "accompagnement personnalisé",
        description:
          "Des conseils adaptés à votre situation, vos objectifs et votre profil emprunteur.",
        icon: ShieldCheck,
        accent: "dark",
      },
    ],
    [reviewsCount, rating]
  );

  return (
    <section className="relative overflow-hidden py-10 md:py-14">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-10 top-4 h-40 w-40 rounded-full bg-amber-100/35 blur-3xl" />
        <div className="absolute right-0 top-0 h-48 w-48 rounded-full bg-neutral-900/5 blur-3xl" />
      </div>

      <Container className="relative z-10">
        <div className="overflow-hidden rounded-[2rem] border border-white/60 bg-white/72 p-4 shadow-[0_18px_50px_rgba(17,17,17,0.06)] backdrop-blur-xl md:p-5">
          <div className="grid gap-4 md:grid-cols-3">
            {trustItems.map((item, index) => {
              const Icon = item.icon;
              const isGold = item.accent === "gold";

              return (
                <motion.article
                  key={item.label}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.4 }}
                  transition={{
                    duration: 0.45,
                    delay: index * 0.08,
                    ease: "easeOut",
                  }}
                  className="group relative overflow-hidden rounded-[1.6rem] border border-black/5 bg-white/65 p-6 shadow-sm transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_16px_35px_rgba(17,17,17,0.06)]"
                >
                  <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(251,191,36,0.10),transparent_34%)] opacity-80" />

                  <div className="relative z-10">
                    <div className="flex items-start justify-between gap-4">
                      <div
                        className={`rounded-2xl p-3 shadow-sm ${
                          isGold
                            ? "border border-amber-100 bg-amber-50/85 text-amber-700"
                            : "border border-neutral-200 bg-neutral-50 text-neutral-700"
                        }`}
                      >
                        <Icon size={20} />
                      </div>

                      <div className="h-px flex-1 self-center bg-gradient-to-r from-black/10 to-transparent" />
                    </div>

                    <p className="mt-5 text-2xl font-semibold tracking-[-0.03em] text-neutral-950 md:text-[1.75rem]">
                      {item.value}
                    </p>

                    <p className="mt-1 text-sm font-medium text-neutral-900">
                      {item.label}
                    </p>

                    <p className="mt-3 text-sm leading-7 text-neutral-600">
                      {item.description}
                    </p>
                  </div>
                </motion.article>
              );
            })}
          </div>
        </div>
      </Container>
    </section>
  );
}