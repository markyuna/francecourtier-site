import Image from "next/image";
import Link from "next/link";
import {setRequestLocale} from "next-intl/server";
import {
  ArrowRight,
  BadgeCheck,
  Banknote,
  Clock3,
  FileText,
  Handshake,
  ShieldCheck,
  TrendingDown,
} from "lucide-react";

import Container from "@/components/layout/Container";

type Props = {
  params: Promise<{locale: string}>;
};

const advantages = [
  {
    title: "Expert du financement",
    description:
      "Nous mettons à votre service une expertise solide en prêt immobilier et un réseau de partenaires fiables pour construire une solution adaptée à votre profil emprunteur.",
    icon: BadgeCheck,
  },
  {
    title: "Taux attractifs",
    description:
      "Grâce à notre accompagnement et à notre capacité de négociation, nous recherchons pour vous des conditions de financement compétitives et durables.",
    icon: TrendingDown,
  },
  {
    title: "Rapide et efficace",
    description:
      "Nos équipes vous accompagnent avec méthode et réactivité afin de faire avancer votre projet sans perte de temps inutile.",
    icon: Clock3,
  },
  {
    title: "Accompagnement personnalisé",
    description:
      "De l’étude de votre situation à la signature finale, nous restons présents à chaque étape avec des conseils clairs et adaptés.",
    icon: Handshake,
  },
];

const steps = [
  {
    title: "Analyse de votre projet",
    description:
      "Nous prenons le temps de comprendre votre situation, vos objectifs et votre capacité d’emprunt.",
    icon: FileText,
  },
  {
    title: "Recherche de la meilleure offre",
    description:
      "Nous sollicitons nos partenaires bancaires pour identifier une solution cohérente avec votre profil et vos besoins.",
    icon: Banknote,
  },
  {
    title: "Mise en place du financement",
    description:
      "Nous vous guidons dans la constitution du dossier, le choix du montage et des garanties adaptées.",
    icon: ShieldCheck,
  },
];

export default async function PretImmobilierPage({params}: Props) {
  const {locale} = await params;
  setRequestLocale(locale);

  return (
    <main className="relative overflow-hidden bg-white text-neutral-900">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-0 top-0 h-[420px] w-[420px] rounded-full bg-orange-100/60 blur-3xl" />
        <div className="absolute right-0 top-24 h-[360px] w-[360px] rounded-full bg-amber-100/50 blur-3xl" />
      </div>

      <section className="relative py-16 md:py-24">
        <Container>
          <div className="grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
            <div className="max-w-2xl">
              <p className="mb-4 inline-flex rounded-full border border-orange-200 bg-white/80 px-4 py-2 text-sm font-medium text-orange-700 shadow-sm backdrop-blur">
                NOS SERVICES
              </p>

              <h1 className="text-4xl font-semibold tracking-tight text-neutral-950 md:text-5xl lg:text-6xl">
                Prêt immobilier
              </h1>

              <p className="mt-6 text-lg leading-8 text-neutral-600">
                Chez France Courtier, nous vous accompagnons dans votre projet
                d’achat immobilier avec une approche claire, humaine et
                stratégique. Notre expertise du financement et notre réseau de
                partenaires nous permettent de vous orienter vers une solution
                réellement adaptée à votre situation.
              </p>

              <div className="mt-8 flex flex-col gap-4 sm:flex-row">
                <Link
                  href={`/${locale}/contact`}
                  className="inline-flex items-center justify-center gap-2 rounded-2xl bg-neutral-950 px-6 py-3.5 text-sm font-medium text-white transition hover:bg-neutral-800"
                >
                  Plus d&apos;informations
                  <ArrowRight className="h-4 w-4" />
                </Link>

                <a
                  href="#accompagnement"
                  className="inline-flex items-center justify-center rounded-2xl border border-neutral-200 bg-white px-6 py-3.5 text-sm font-medium text-neutral-700 transition hover:border-neutral-300 hover:bg-neutral-50"
                >
                  Découvrir l’accompagnement
                </a>
              </div>

              <div className="mt-10 grid gap-4 sm:grid-cols-3">
                <div className="rounded-2xl border border-black/5 bg-white/80 p-4 shadow-sm backdrop-blur">
                  <p className="text-sm text-neutral-500">Expertise</p>
                  <p className="mt-1 font-medium text-neutral-900">
                    Financement immobilier
                  </p>
                </div>
                <div className="rounded-2xl border border-black/5 bg-white/80 p-4 shadow-sm backdrop-blur">
                  <p className="text-sm text-neutral-500">Accompagnement</p>
                  <p className="mt-1 font-medium text-neutral-900">
                    Personnalisé à chaque étape
                  </p>
                </div>
                <div className="rounded-2xl border border-black/5 bg-white/80 p-4 shadow-sm backdrop-blur">
                  <p className="text-sm text-neutral-500">Objectif</p>
                  <p className="mt-1 font-medium text-neutral-900">
                    Conditions optimisées
                  </p>
                </div>
              </div>
            </div>

            <div className="relative">
              <div className="absolute -inset-4 rounded-[2rem] bg-gradient-to-br from-orange-100/70 via-amber-50 to-white blur-2xl" />
              <div className="relative overflow-hidden rounded-[2rem] border border-black/5 bg-white p-3 shadow-[0_20px_80px_-30px_rgba(0,0,0,0.25)]">
                <div className="relative aspect-[4/5] overflow-hidden rounded-[1.5rem]">
                  <Image
                    src="https://francecourtier.fr/wp-content/uploads/2024/04/pretimmobilier.jpg"
                    alt="Prêt immobilier"
                    fill
                    className="object-cover"
                    unoptimized
                    sizes="(max-width: 1024px) 100vw, 45vw"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-neutral-950/45 via-neutral-950/10 to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
                    <p className="text-sm font-medium text-white/80">
                      Accompagnement sur mesure
                    </p>
                    <p className="mt-2 text-xl font-semibold md:text-2xl">
                      Un financement pensé pour votre projet et votre profil.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Container>
      </section>

      <section id="accompagnement" className="relative pb-12 md:pb-20">
        <Container>
          <div className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
            <div className="rounded-[2rem] border border-black/5 bg-white p-7 shadow-sm md:p-10">
              <p className="text-sm font-medium uppercase tracking-[0.18em] text-orange-600">
                Bénéficiez d&apos;un accompagnement précis
              </p>
              <h2 className="mt-4 text-3xl font-semibold tracking-tight text-neutral-950 md:text-4xl">
                Un suivi sérieux pour faire avancer votre achat immobilier
              </h2>

              <div className="mt-6 space-y-5 text-base leading-8 text-neutral-600">
                <p>
                  N&apos;hésitez pas à nous contacter pour en savoir plus sur
                  nos offres de prêt immobilier. Nous travaillons avec les
                  principales banques et établissements de crédit en France afin
                  de vous proposer les meilleures conditions de financement
                  possibles.
                </p>
                <p>
                  Selon votre situation et votre profil emprunteur, nous pouvons
                  vous orienter vers un taux fixe ou variable, tout en vous
                  accompagnant dans la recherche de la garantie la plus adaptée
                  à votre projet.
                </p>
                <p>
                  Nous attachons une grande importance à la transparence, à la
                  pédagogie et à la qualité de service. Notre rôle est de vous
                  aider à comprendre les options qui s’offrent à vous pour faire
                  un choix éclairé, en toute confiance.
                </p>
              </div>
            </div>

            <div className="overflow-hidden rounded-[2rem] border border-black/5 bg-neutral-950 text-white shadow-sm">
              <div className="relative aspect-[16/11]">
                <Image
                  src="https://francecourtier.fr/wp-content/uploads/2020/06/hero_image_07.png"
                  alt="Accompagnement prêt immobilier"
                  fill
                  className="object-cover opacity-80"
                  unoptimized
                  sizes="(max-width: 1024px) 100vw, 45vw"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-neutral-950/60 to-neutral-950/10" />
              </div>

              <div className="space-y-4 p-7 md:p-8">
                <h3 className="text-2xl font-semibold">
                  Ce que nous recherchons pour vous
                </h3>
                <ul className="space-y-3 text-sm leading-7 text-white/80">
                  <li className="flex gap-3">
                    <span className="mt-1 h-2 w-2 rounded-full bg-orange-400" />
                    Une solution cohérente avec votre capacité d’emprunt
                  </li>
                  <li className="flex gap-3">
                    <span className="mt-1 h-2 w-2 rounded-full bg-orange-400" />
                    Des conditions de remboursement lisibles et adaptées
                  </li>
                  <li className="flex gap-3">
                    <span className="mt-1 h-2 w-2 rounded-full bg-orange-400" />
                    Un accompagnement fiable jusqu’à la finalisation du dossier
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </Container>
      </section>

      <section className="relative py-12 md:py-20">
        <Container>
          <div className="max-w-3xl">
            <p className="text-sm font-medium uppercase tracking-[0.18em] text-orange-600">
              Les avantages de faire appel à France Courtier
            </p>
            <h2 className="mt-4 text-3xl font-semibold tracking-tight text-neutral-950 md:text-4xl">
              Une expertise concrète au service de votre financement
            </h2>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
            {advantages.map(({title, description, icon: Icon}) => (
              <article
                key={title}
                className="group rounded-[1.75rem] border border-black/5 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-50 text-orange-600">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-5 text-xl font-semibold text-neutral-950">
                  {title}
                </h3>
                <p className="mt-3 text-sm leading-7 text-neutral-600">
                  {description}
                </p>
              </article>
            ))}
          </div>
        </Container>
      </section>

      <section className="relative py-12 md:py-20">
        <Container>
          <div className="rounded-[2rem] border border-black/5 bg-gradient-to-br from-neutral-950 to-neutral-900 p-8 text-white shadow-[0_20px_80px_-30px_rgba(0,0,0,0.45)] md:p-10">
            <div className="max-w-3xl">
              <p className="text-sm font-medium uppercase tracking-[0.18em] text-orange-300">
                Notre méthode
              </p>
              <h2 className="mt-4 text-3xl font-semibold tracking-tight md:text-4xl">
                Un accompagnement structuré, de la première étude à la
                signature
              </h2>
            </div>

            <div className="mt-10 grid gap-5 md:grid-cols-3">
              {steps.map(({title, description, icon: Icon}, index) => (
                <div
                  key={title}
                  className="rounded-[1.5rem] border border-white/10 bg-white/5 p-6 backdrop-blur"
                >
                  <div className="flex items-center gap-4">
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/10 text-orange-300">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="text-sm font-medium text-white/50">
                      0{index + 1}
                    </span>
                  </div>
                  <h3 className="mt-5 text-xl font-semibold">{title}</h3>
                  <p className="mt-3 text-sm leading-7 text-white/75">
                    {description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </Container>
      </section>

      <section className="relative pb-20 pt-6 md:pb-24">
        <Container>
          <div className="rounded-[2rem] border border-orange-100 bg-gradient-to-br from-orange-50 via-white to-amber-50 p-8 shadow-sm md:p-10">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-3xl">
                <p className="text-sm font-medium uppercase tracking-[0.18em] text-orange-600">
                  La transparence de nos courtiers
                </p>
                <h2 className="mt-4 text-3xl font-semibold tracking-tight text-neutral-950 md:text-4xl">
                  Une relation fondée sur la clarté, la confiance et
                  l’honnêteté
                </h2>
                <p className="mt-5 text-base leading-8 text-neutral-600">
                  Chez France Courtier, nous sommes convaincus que la qualité
                  d’un accompagnement repose aussi sur la clarté des échanges.
                  C’est pourquoi nous vous expliquons en détail les différentes
                  options de financement, ainsi que les conditions proposées,
                  afin que vous puissiez avancer avec une vision complète et
                  sereine de votre projet.
                </p>
              </div>

              <Link
                href={`/${locale}/contact`}
                className="inline-flex items-center justify-center gap-2 self-start rounded-2xl bg-neutral-950 px-6 py-3.5 text-sm font-medium text-white transition hover:bg-neutral-800"
              >
                Nous contacter
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </Container>
      </section>
    </main>
  );
}