import type { Metadata } from "next";
import { ArrowUpRight, Star } from "lucide-react";

import Container from "@/components/layout/Container";
import { getGoogleReviews } from "@/lib/google-reviews";

export const metadata: Metadata = {
  title: "Avis clients | France Courtier",
  description:
    "Tous les avis Google publiés par les clients de France Courtier, courtier en prêt immobilier, rachat de crédit et assurance emprunteur.",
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
    <section className="py-20 md:py-24">
      <Container>
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-sm font-medium uppercase tracking-[0.24em] text-[#9c7b3d]">
            Avis clients
          </p>
          <h1 className="mt-4 text-4xl font-semibold tracking-[-0.04em] text-neutral-950 md:text-6xl">
            Ce que disent nos clients
          </h1>
          <div className="mx-auto mt-4 h-[6px] w-44 rounded-full bg-neutral-950" />

          {data ? (
            <div className="mt-8 flex flex-col items-center gap-2">
              <div className="flex items-center gap-3">
                <Stars value={Math.round(data.rating ?? 0)} />
                <span className="text-lg font-semibold text-neutral-950">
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
                  className="mt-3 inline-flex items-center gap-2 rounded-2xl bg-[#4b83ea] px-5 py-3 text-sm font-medium text-white"
                >
                  Voir sur Google
                  <ArrowUpRight className="h-4 w-4" />
                </a>
              ) : null}
            </div>
          ) : null}
        </div>

        {reviews.length > 0 ? (
          <div className="mt-14 columns-1 gap-6 md:columns-2 xl:columns-3">
            {reviews.map((review, index) => (
              <article
                key={`${review.author}-${review.publishTime ?? index}`}
                className="mb-6 break-inside-avoid rounded-[30px] bg-[#2a2a2d] p-6 text-white shadow-[0_20px_50px_rgba(17,17,17,0.08)]"
              >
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
                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#f08a24] text-sm font-semibold text-white">
                      {review.author.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="truncate text-lg font-semibold">{review.author}</p>
                    <p className="text-sm text-white/55">
                      {review.relativePublishTimeDescription}
                    </p>
                  </div>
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
            ))}
          </div>
        ) : (
          <p className="mt-14 text-center text-neutral-600">
            Les avis ne sont pas disponibles pour le moment.
          </p>
        )}
      </Container>
    </section>
  );
}
