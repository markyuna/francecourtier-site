"use client";

import { useEffect, useState } from "react";
import { Star, ArrowUpRight } from "lucide-react";

type Review = {
  author: string;
  photo: string | null;
  profileUri: string | null;
  rating: number | null;
  text: string;
  publishTime: string | null;
  relativePublishTimeDescription: string;
};

type ReviewsData = {
  name: string;
  rating: number | null;
  userRatingCount: number;
  googleMapsUri: string | null;
  reviews: Review[];
};

export default function GoogleReviewsSection() {
  const [data, setData] = useState<ReviewsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function loadReviews() {
      try {
        const res = await fetch("/api/google-reviews");
        const json = await res.json();

        if (!active) return;
        setData(json);
      } catch (error) {
        console.error(error);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadReviews();

    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <section className="px-6 py-16">
        <div className="mx-auto max-w-7xl">
          <div className="h-10 w-72 animate-pulse rounded-2xl bg-neutral-200" />
          <div className="mt-6 grid gap-6 md:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className="h-64 animate-pulse rounded-3xl bg-neutral-200"
              />
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (!data) return null;

  return (
    <section className="px-6 py-16 md:py-24">
      <div className="mx-auto max-w-7xl">
        <div className="mb-10 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-sm font-medium uppercase tracking-[0.22em] text-[#8b6a2d]">
              Testimonials
            </p>
            <h2 className="mt-3 text-4xl font-semibold tracking-tight md:text-5xl">
              Quelques avis clients
            </h2>
          </div>

          <div className="rounded-3xl border border-black/5 bg-white px-6 py-5 shadow-sm">
            <p className="text-sm text-neutral-500">{data.name}</p>
            <div className="mt-2 flex items-center gap-2">
              <span className="text-3xl font-semibold">
                {data.rating?.toFixed(1) ?? "-"}
              </span>
              <div className="flex items-center gap-1 text-[#c7a15b]">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="h-4 w-4 fill-current" />
                ))}
              </div>
            </div>
            <p className="mt-1 text-sm text-neutral-600">
              {data.userRatingCount} avis Google
            </p>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {data.reviews?.slice(0, 6).map((review, index) => (
            <article
              key={`${review.author}-${index}`}
              className="rounded-[28px] border border-black/5 bg-[#1f1f1f] p-6 text-white shadow-[0_18px_50px_rgba(0,0,0,0.08)]"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-lg font-semibold">{review.author}</p>
                  <p className="mt-1 text-sm text-white/60">
                    {review.relativePublishTimeDescription || ""}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex gap-1 text-[#f5c043]">
                {Array.from({ length: review.rating ?? 5 }).map((_, i) => (
                  <Star key={i} className="h-4 w-4 fill-current" />
                ))}
              </div>

              <p className="mt-4 line-clamp-5 text-base leading-7 text-white/90">
                {review.text}
              </p>
            </article>
          ))}
        </div>

        {data.googleMapsUri && (
          <div className="mt-8">
            <a
              href={data.googleMapsUri}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-neutral-950 px-6 py-3 text-sm font-medium text-white"
            >
              Voir tous les avis sur Google
              <ArrowUpRight className="h-4 w-4" />
            </a>
          </div>
        )}
      </div>
    </section>
  );
}