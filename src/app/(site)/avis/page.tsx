import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Quote, Star } from "lucide-react";

import Container from "@/components/layout/Container";
import Reveal from "@/components/home/Reveal";
import WordReveal from "@/components/home/WordReveal";
import { accents } from "@/lib/accents";
import { getGoogleReviews } from "@/lib/google-reviews";

export const metadata: Metadata = {
  title: "Avis clients",
  description:
    "Tous les avis Google publiés par les clients de France Courtier, courtier en prêt immobilier, rachat de crédit et assurance emprunteur.",
  alternates: {canonical: "/avis"},
};

export const revalidate = 3600;

function Stars({ value }: { value: number }) {
  return (
    <div className="flex items-center gap-1 text-[#d4a63f]" aria-label={`${value} sur 5`}>
      {Array.from({ length: 5 }).map((_, index) => (
        <Star
          key={index}
          className={`h-4 w-4 ${index < value ? "fill-current" : "fill-transparent opacity-25"}`}
        />
      ))}
    </div>
  );
}

export default async function AvisPage() {
  const data = await getGoogleReviews();
  const reviews = data?.reviews ?? [];

  return (
    <section className="relative overflow-hidden py-20 md:py-24">
      <div className="pointer-events-none absolute inset-0">
        <div className="animate-float-slow absolute -left-24 top-10 h-80 w-80 rounded-full bg-amber-200/40 blur-3xl" />
        <div className="animate-float-slower absolute right-0 top-40 h-80 w-80 rounded-full bg-rose-200/35 blur-3xl" />
        <div className="animate-float-slow absolute bottom-20 left-1/3 h-72 w-72 rounded-full bg-sky-200/30 blur-3xl" />
      </div>

      <Container className="relative z-10">
        <div className="mx-auto max-w-3xl text-center">
          <p className="inline-flex items-center gap-2 rounded-full border border-amber-200/70 bg-white/80 px-4 py-2 text-xs font-semibold uppercase tracking-[0.22em] text-[#9c7b3d] shadow-sm backdrop-blur">
            <span className="h-2 w-2 animate-pulse rounded-full bg-amber-500" />
            Avis clients
          </p>
          <h1 className="mt-5 text-4xl font-semibold tracking-[-0.04em] text-neutral-950 md:text-6xl">
            <WordReveal text="Ce que disent" />{" "}
            <WordReveal text="nos clients" className="text-gradient-animated" delay={0.2} />
          </h1>
          <div className="mx-auto mt-4 h-[6px] w-44 rounded-full bg-gradient-to-r from-amber-400 via-rose-400 to-sky-400" />

          {data ? (
            <Reveal delay={0.2} className="mt-10">
              <div className="mx-auto flex max-w-sm flex-col items-center gap-2 rounded-[28px] border border-white/70 bg-white/80 px-8 py-6 shadow-[0_20px_60px_rgba(17,17,17,0.08)] backdrop-blur-xl">
                <div className="flex items-center gap-3">
                  <Stars value={Math.round(data.rating ?? 0)} />
                  <span className="text-gradient-animated text-3xl font-bold">
                    {data.rating ? data.rating.toFixed(1) : "-"}
                  </span>
                </div>
                {data.userRatingCount ? (
                  <p className="text-sm text-neutral-600">
                    {data.userRatingCount} avis Google
                  </p>
                ) : null}
                {data.googleMapsUri ? (
                  <a
                    href={data.googleMapsUri}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-shine mt-3 inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[#4b83ea] to-indigo-500 px-5 py-3 text-sm font-medium text-white shadow-[0_12px_30px_rgba(75,131,234,0.25)] transition duration-300 hover:-translate-y-0.5"
                  >
                    Voir sur Google
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                ) : null}
              </div>
            </Reveal>
          ) : null}
        </div>

        {reviews.length > 0 ? (
          <div className="mt-14 columns-1 gap-6 md:columns-2 xl:columns-3">
            {reviews.map((review, index) => (
              <Reveal
                key={`${review.author}-${review.publishTime ?? index}`}
                delay={(index % 3) * 0.08}
                className="mb-6 break-inside-avoid"
              >
              <article className="group relative overflow-hidden rounded-[30px] bg-[#2a2a2d] p-6 text-white shadow-[0_20px_50px_rgba(17,17,17,0.08)] transition duration-300 hover:-translate-y-1.5 hover:shadow-[0_28px_60px_rgba(17,17,17,0.22)]">
                <div className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${accents[index % accents.length]}`} />
                <div className="flex items-center gap-3">
                  {review.authorPhoto ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={review.authorPhoto}
                      alt={review.author}
                      className="h-11 w-11 rounded-full object-cover"
                      loading="lazy"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div className={`flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br ${accents[index % accents.length]} text-sm font-semibold text-white`}>
                      {review.author.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-lg font-semibold">{review.author}</p>
                    <p className="text-sm text-white/55">
                      {review.relativePublishTimeDescription}
                    </p>
                  </div>
                  <Quote className="h-6 w-6 shrink-0 text-amber-300/40 transition duration-500 group-hover:rotate-12 group-hover:text-amber-300/80" />
                </div>

                <div className="mt-5">
                  <Stars value={review.rating} />
                </div>

                {review.text ? (
                  <p className="mt-5 text-base leading-8 text-white/90">
                    {review.text}
                  </p>
                ) : null}

                {review.reply ? (
                  <div className="mt-5 rounded-2xl bg-white/5 p-4 text-sm leading-7 text-white/75">
                    <p className="mb-1 font-semibold text-white">
                      Réponse de France Courtier
                    </p>
                    {review.reply}
                  </div>
                ) : null}
              </article>
              </Reveal>
            ))}
          </div>
        ) : (
          <p className="mt-14 text-center text-neutral-600">
            Les avis ne sont pas disponibles pour le moment.
          </p>
        )}

        <Reveal className="mt-16">
          <div className="relative overflow-hidden rounded-[2rem] bg-neutral-950 px-6 py-12 text-center text-white md:px-12">
            <div className="animate-float-slow pointer-events-none absolute -right-16 -top-20 h-72 w-72 rounded-full bg-amber-500/30 blur-3xl" />
            <div className="relative mx-auto max-w-2xl">
              <h2 className="text-2xl font-semibold tracking-tight md:text-4xl">
                Et si votre projet était le prochain ?
              </h2>
              <p className="mt-4 text-neutral-300">
                Parlez-nous de votre besoin et recevez une première étude personnalisée.
              </p>
              <Link
                href="/devis"
                className="btn-shine group mt-7 inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 text-sm font-semibold text-neutral-950 shadow-[0_10px_40px_rgba(245,158,11,0.35)] transition duration-300 hover:-translate-y-0.5"
              >
                Demander mon étude gratuite
                <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
              </Link>
            </div>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
