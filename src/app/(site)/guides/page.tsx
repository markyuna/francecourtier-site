import type {Metadata} from "next";
import Link from "next/link";
import {ArrowRight, BookOpen, Clock3} from "lucide-react";

import Container from "@/components/layout/Container";
import Reveal from "@/components/home/Reveal";
import WordReveal from "@/components/home/WordReveal";
import JsonLd from "@/components/seo/JsonLd";
import {GUIDES, formatGuideDate} from "@/lib/guides";
import {breadcrumbJsonLd} from "@/lib/site";

export const metadata: Metadata = {
  title: "Guides pratiques du crédit immobilier",
  description:
    "Taux d’endettement, frais de notaire, assurance emprunteur : nos guides pour préparer votre projet de financement immobilier.",
  alternates: {canonical: "/guides"},
};

export default function GuidesPage() {
  return (
    <main className="relative overflow-hidden bg-[linear-gradient(180deg,#fffaf7_0%,#fff6ef_42%,#ffffff_100%)] py-16 md:py-24">
      <JsonLd
        data={breadcrumbJsonLd([
          {name: "Accueil", path: "/"},
          {name: "Guides", path: "/guides"},
        ])}
      />
      <div className="pointer-events-none absolute inset-0">
        <div className="animate-float-slow absolute left-[-8rem] top-[-5rem] h-[22rem] w-[22rem] rounded-full bg-amber-200/50 blur-3xl" />
        <div className="animate-float-slower absolute right-[-6rem] top-[20%] h-[22rem] w-[22rem] rounded-full bg-sky-200/30 blur-3xl" />
      </div>

      <Container className="relative z-10">
        <div className="mx-auto max-w-3xl text-center">
          <p className="inline-flex items-center gap-2 rounded-full border border-amber-200/70 bg-white/80 px-4 py-2 text-xs font-semibold uppercase tracking-[0.22em] text-neutral-600 shadow-sm backdrop-blur">
            <span className="h-2 w-2 animate-pulse rounded-full bg-amber-500" />
            Guides pratiques
          </p>
          <h1 className="mt-5 text-4xl font-semibold tracking-tight text-neutral-950 md:text-5xl md:leading-[1.1]">
            <WordReveal text="Préparez votre projet" />{" "}
            <WordReveal text="en toute clarté" className="text-gradient-animated" delay={0.25} />
          </h1>
          <p className="mt-5 text-base leading-7 text-neutral-600 md:text-lg">
            Les règles qui comptent pour obtenir votre financement, expliquées simplement, avec des exemples
            chiffrés.
          </p>
        </div>

        <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {GUIDES.map((guide, i) => (
            <Reveal key={guide.slug} delay={i * 0.06} className="h-full">
              <Link
                href={`/guides/${guide.slug}`}
                className="group flex h-full flex-col rounded-[28px] border border-white/70 bg-white/85 p-6 shadow-[0_18px_50px_rgba(17,17,17,0.06)] backdrop-blur transition hover:-translate-y-1 hover:shadow-[0_24px_60px_rgba(17,17,17,0.10)]"
              >
                <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
                  <BookOpen size={14} aria-hidden />
                  {guide.category}
                </span>
                <h2 className="mt-4 text-xl font-semibold tracking-[-0.02em] text-neutral-950">{guide.title}</h2>
                <p className="mt-2 flex-1 text-sm leading-6 text-neutral-600">{guide.description}</p>
                <div className="mt-5 flex items-center justify-between text-xs text-neutral-500">
                  <span className="inline-flex items-center gap-1.5">
                    <Clock3 size={14} aria-hidden />
                    {guide.readingMinutes} min · {formatGuideDate(guide.updatedAt)}
                  </span>
                  <ArrowRight
                    size={16}
                    className="text-neutral-400 transition group-hover:translate-x-1 group-hover:text-orange-500"
                    aria-hidden
                  />
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </Container>
    </main>
  );
}
