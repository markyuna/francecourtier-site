import type {Metadata} from "next";
import Link from "next/link";
import {notFound} from "next/navigation";
import {ArrowLeft, ArrowRight, Calculator, Clock3, Info} from "lucide-react";

import Container from "@/components/layout/Container";
import JsonLd from "@/components/seo/JsonLd";
import {GUIDES, formatGuideDate, getGuide, type GuideBlock} from "@/lib/guides";
import {SIMULATEUR_CONFIG} from "@/lib/simulateurs/config";
import {SIMULATOR_LABELS} from "@/lib/simulateurs/labels";
import {SITE_URL, breadcrumbJsonLd} from "@/lib/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return GUIDES.map((guide) => ({slug: guide.slug}));
}

type Props = {params: Promise<{slug: string}>};

export async function generateMetadata({params}: Props): Promise<Metadata> {
  const guide = getGuide((await params).slug);
  if (!guide) return {};
  return {
    title: guide.title,
    description: guide.description,
    alternates: {canonical: `/guides/${guide.slug}`},
    openGraph: {type: "article", siteName: "France Courtier", locale: "fr_FR", title: guide.title, description: guide.description, modifiedTime: guide.updatedAt},
  };
}

function Block({block}: {block: GuideBlock}) {
  if (block.type === "p") return <p>{block.text}</p>;
  if (block.type === "list") {
    return (
      <ul className="list-disc space-y-2 pl-5 marker:text-orange-400">
        {block.items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    );
  }
  return (
    <div className="rounded-2xl border border-amber-200/70 bg-amber-50/60 p-5">
      <p className="text-sm font-semibold text-amber-800">{block.title}</p>
      <ul className="mt-2 space-y-1.5 text-[15px] text-neutral-800">
        {block.lines.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
    </div>
  );
}

export default async function GuidePage({params}: Props) {
  const guide = getGuide((await params).slug);
  if (!guide) notFound();

  const path = `/guides/${guide.slug}`;
  const others = GUIDES.filter((g) => g.slug !== guide.slug);

  return (
    <main className="relative bg-[linear-gradient(180deg,#fffaf7_0%,#ffffff_40%)] py-14 md:py-20">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: guide.title,
          description: guide.description,
          dateModified: guide.updatedAt,
          inLanguage: "fr-FR",
          mainEntityOfPage: `${SITE_URL}${path}`,
          author: {"@id": `${SITE_URL}/#organisation`, "@type": "Organization", name: "France Courtier"},
          publisher: {"@id": `${SITE_URL}/#organisation`, "@type": "Organization", name: "France Courtier"},
        }}
      />
      <JsonLd
        data={breadcrumbJsonLd([
          {name: "Accueil", path: "/"},
          {name: "Guides", path: "/guides"},
          {name: guide.title, path},
        ])}
      />

      <Container>
        <article className="mx-auto max-w-3xl">
          <Link
            href="/guides"
            className="inline-flex items-center gap-1.5 text-sm text-neutral-500 transition hover:text-neutral-950"
          >
            <ArrowLeft size={16} aria-hidden />
            Tous les guides
          </Link>

          <p className="mt-6 text-xs font-semibold uppercase tracking-[0.2em] text-orange-500">{guide.category}</p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-neutral-950 md:text-[2.75rem] md:leading-[1.15]">
            {guide.title}
          </h1>
          <p className="mt-4 inline-flex items-center gap-1.5 text-sm text-neutral-500">
            <Clock3 size={15} aria-hidden />
            {guide.readingMinutes} min de lecture · mis à jour le {formatGuideDate(guide.updatedAt)}
          </p>
          <p className="mt-6 text-lg leading-8 text-neutral-700">{guide.intro}</p>

          <div className="mt-10 space-y-10">
            {guide.sections.map((section) => (
              <section key={section.heading}>
                <h2 className="text-2xl font-semibold tracking-[-0.02em] text-neutral-950">{section.heading}</h2>
                <div className="mt-4 space-y-4 text-[16px] leading-7 text-neutral-700">
                  {section.blocks.map((block, i) => (
                    <Block key={i} block={block} />
                  ))}
                </div>
              </section>
            ))}
          </div>

          <p className="mt-10 flex gap-2 rounded-2xl bg-neutral-50 p-4 text-sm leading-6 text-neutral-500">
            <Info size={18} className="mt-0.5 shrink-0" aria-hidden />
            Informations générales et chiffres indicatifs ({SIMULATEUR_CONFIG.updatedAt}), qui ne remplacent pas
            une étude personnalisée. Un crédit vous engage et doit être remboursé. Vérifiez vos capacités de
            remboursement avant de vous engager.
          </p>

          <div className="mt-10 rounded-[28px] bg-neutral-950 p-6 text-white md:p-8">
            <h2 className="text-xl font-semibold md:text-2xl">Et pour votre projet ?</h2>
            <p className="mt-2 text-sm leading-6 text-white/70">
              Faites une première estimation en deux minutes, puis demandez une étude gratuite : un courtier
              vérifie votre dossier et compare les offres pour vous.
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Link
                href={`/simulateur?type=${guide.simulator}`}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 px-6 py-3 text-sm font-semibold text-white transition hover:-translate-y-0.5"
              >
                <Calculator size={17} aria-hidden />
                Simulateur {SIMULATOR_LABELS[guide.simulator].toLowerCase()}
              </Link>
              <Link
                href="/devis"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-white/20 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                Demander une étude gratuite
                <ArrowRight size={16} aria-hidden />
              </Link>
            </div>
          </div>

          <div className="mt-12">
            <h2 className="text-lg font-semibold text-neutral-950">À lire aussi</h2>
            <ul className="mt-4 space-y-3">
              {others.map((g) => (
                <li key={g.slug}>
                  <Link href={`/guides/${g.slug}`} className="group inline-flex items-center gap-2 text-neutral-700 hover:text-orange-600">
                    <ArrowRight size={15} className="text-neutral-400 group-hover:text-orange-500" aria-hidden />
                    {g.title}
                  </Link>
                </li>
              ))}
              <li>
                <Link href={guide.service.href} className="group inline-flex items-center gap-2 text-neutral-700 hover:text-orange-600">
                  <ArrowRight size={15} className="text-neutral-400 group-hover:text-orange-500" aria-hidden />
                  {guide.service.label}
                </Link>
              </li>
            </ul>
          </div>
        </article>
      </Container>
    </main>
  );
}
