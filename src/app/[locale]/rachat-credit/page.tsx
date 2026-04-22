import Image from "next/image";
import {setRequestLocale} from "next-intl/server";
import {
  ArrowRight,
  BadgeCheck,
  Banknote,
  CircleDollarSign,
  FileCheck2,
  ShieldCheck,
  Sparkles,
  CheckCircle2,
} from "lucide-react";

import {Link} from "@/i18n/navigation";

type Props = {
  params: Promise<{locale: string}>;
};

const benefits = [
  {
    title: "Expert du financement",
    description:
      "Nous sommes spécialistes du financement immobilier et du rachat de crédit, avec une solide expérience et un réseau de partenaires fiables. Chaque solution est pensée selon vos besoins et votre profil emprunteur.",
    icon: BadgeCheck,
  },
  {
    title: "Taux attractifs",
    description:
      "Grâce à notre expertise et à notre réseau d’établissements partenaires, nous négocions pour vous des conditions compétitives et des mensualités adaptées à votre situation.",
    icon: CircleDollarSign,
  },
  {
    title: "Rapide et efficace",
    description:
      "Nos équipes vous accompagnent avec réactivité pour mettre en place votre projet dans les meilleurs délais, avec un suivi clair et structuré.",
    icon: Sparkles,
  },
  {
    title: "Accompagnement personnalisé",
    description:
      "De l’étude de votre situation à la finalisation du financement, nous restons présents à chaque étape pour vous conseiller avec précision.",
    icon: FileCheck2,
  },
  {
    title: "Transparence de nos courtiers",
    description:
      "Nous vous expliquons chaque option de manière claire et précise, afin que vous puissiez avancer avec une vision complète des conditions proposées.",
    icon: ShieldCheck,
  },
];

const treasuryUses = [
  "Travaux",
  "Études des enfants",
  "Véhicule",
  "Imprévus",
];

const keyPoints = [
  "Un seul crédit à rembourser",
  "Une mensualité unique adaptée à votre budget",
  "Une gestion financière simplifiée",
  "Possibilité d’intégrer une trésorerie complémentaire",
];

export default async function RachatCreditPage({params}: Props) {
  const {locale} = await params;
  setRequestLocale(locale);

  return (
    <main className="bg-white text-neutral-900">
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(245,158,11,0.18),transparent_30%),radial-gradient(circle_at_bottom_right,rgba(251,191,36,0.14),transparent_26%),linear-gradient(to_bottom,#fffdf8,white_45%,#fffaf2)]" />
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-amber-200 to-transparent" />

        <div className="relative mx-auto grid max-w-7xl gap-14 px-6 py-20 md:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:px-10 lg:py-24">
          <div className="flex flex-col justify-center">
            <div className="mb-5 inline-flex w-fit items-center gap-2 rounded-full border border-amber-200/80 bg-white/85 px-4 py-2 text-sm font-medium text-amber-700 shadow-sm backdrop-blur">
              <Banknote className="h-4 w-4" />
              NOS SERVICES
            </div>

            <h1 className="max-w-3xl text-4xl font-semibold tracking-tight text-neutral-950 md:text-5xl lg:text-6xl lg:leading-[1.05]">
              Regroupement de{" "}
              <span className="bg-gradient-to-r from-amber-500 via-orange-500 to-amber-700 bg-clip-text text-transparent">
                crédit
              </span>
            </h1>

            <p className="mt-6 max-w-2xl text-lg leading-8 text-neutral-600">
              Le regroupement de prêts, également appelé rachat de crédits, est
              une solution de financement qui permet de rassembler plusieurs
              prêts en un seul et unique crédit.
            </p>

            <p className="mt-4 max-w-2xl text-base leading-8 text-neutral-600">
              Une solution concrète pour alléger vos mensualités, simplifier la
              gestion de votre budget et retrouver davantage de sérénité dans
              vos finances au quotidien.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 rounded-full bg-neutral-950 px-6 py-3 text-sm font-medium text-white shadow-[0_10px_30px_rgba(0,0,0,0.12)] transition hover:-translate-y-0.5 hover:bg-neutral-800"
              >
                Plus d&apos;informations
                <ArrowRight className="h-4 w-4" />
              </Link>

              <a
                href="#principe"
                className="inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-white px-6 py-3 text-sm font-medium text-neutral-700 transition hover:border-neutral-300 hover:bg-neutral-50"
              >
                Comprendre le principe
              </a>
            </div>

            <div className="mt-10 grid gap-3 sm:grid-cols-2">
              {keyPoints.map((point) => (
                <div
                  key={point}
                  className="rounded-2xl border border-black/5 bg-white/85 px-4 py-4 text-sm text-neutral-700 shadow-[0_12px_30px_rgba(0,0,0,0.04)] backdrop-blur"
                >
                  <span className="inline-flex items-start gap-3">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
                    <span>{point}</span>
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="relative">
            <div className="absolute -left-8 top-8 hidden h-28 w-28 rounded-full bg-amber-200/50 blur-3xl md:block" />
            <div className="absolute -bottom-10 -right-4 hidden h-40 w-40 rounded-full bg-orange-200/50 blur-3xl md:block" />

            <div className="grid gap-5">
              <div className="overflow-hidden rounded-[30px] border border-black/5 bg-white shadow-[0_24px_70px_rgba(0,0,0,0.08)]">
                <div className="relative aspect-[4/3] w-full">
                  <Image
                    src="/images/rachat-credit/hero_image_07.png"
                    alt="Illustration regroupement de crédit"
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 42vw"
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-tr from-black/10 via-transparent to-white/20" />
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-[1.08fr_0.92fr] sm:items-stretch">
                <div className="rounded-[30px] border border-black/5 bg-white/90 p-7 shadow-[0_18px_50px_rgba(0,0,0,0.06)] backdrop-blur">
                  <p className="text-sm font-medium text-amber-700">
                    Bénéficiez d&apos;un accompagnement précis
                  </p>

                  <p className="mt-4 text-sm leading-8 text-neutral-600">
                    Nous travaillons avec les principaux établissements de
                    crédit pour vous proposer les meilleures conditions de
                    financement, selon vos besoins et votre situation
                    financière.
                  </p>
                </div>

                <div className="overflow-hidden rounded-[30px] border border-black/5 bg-white shadow-[0_18px_50px_rgba(0,0,0,0.06)]">
                  <div className="relative aspect-[4/3] h-full min-h-[220px] w-full sm:aspect-auto">
                    <Image
                      src="/images/rachat-credit/hero_inner_03.png"
                      alt="Accompagnement financement"
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 22vw"
                      className="object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/10 via-transparent to-transparent" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section
        id="principe"
        className="mx-auto max-w-7xl px-6 py-18 md:px-8 lg:px-10"
      >
        <div className="grid gap-10 lg:grid-cols-[0.92fr_1.08fr]">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-amber-600">
              Quel est le principe ?
            </p>
            <h2 className="mt-4 text-3xl font-semibold tracking-tight text-neutral-950 md:text-4xl">
              Une seule mensualité pour retrouver plus de clarté.
            </h2>
            <p className="mt-5 text-base leading-8 text-neutral-600">
              Le principe du regroupement de crédit est simple : toutes vos
              dettes sont regroupées en un seul prêt avec une mensualité unique,
              ajustée à votre capacité de remboursement.
            </p>
          </div>

          <div className="rounded-[32px] border border-black/5 bg-gradient-to-br from-white to-amber-50/60 p-8 shadow-[0_20px_60px_rgba(0,0,0,0.05)]">
            <div className="space-y-6 text-neutral-700">
              <p className="leading-8">
                Cette solution permet de mieux gérer votre budget, de prévoir
                plus facilement vos dépenses et, dans de nombreux cas,
                d’alléger votre charge financière mensuelle grâce à un étalement
                du remboursement sur une durée plus longue.
              </p>

              <p className="leading-8">
                En regroupant vos crédits, vous bénéficiez également d’un taux
                d’intérêt unique et d’une gestion beaucoup plus simple, avec un
                seul prêt à suivre au lieu de plusieurs échéances à différentes
                dates.
              </p>

              <p className="leading-8">
                Le nouveau financement peut aussi intégrer une trésorerie
                supplémentaire pour accompagner un projet ou absorber un imprévu
                dans de meilleures conditions.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-8 md:px-8 lg:px-10">
        <div className="rounded-[34px] border border-black/5 bg-neutral-950 px-8 py-10 text-white shadow-[0_28px_90px_rgba(0,0,0,0.18)] md:px-10">
          <div className="grid gap-10 lg:grid-cols-[1fr_0.9fr]">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-amber-300">
                Trésorerie complémentaire
              </p>
              <h3 className="mt-4 text-3xl font-semibold tracking-tight md:text-4xl">
                Un regroupement peut aussi financer un nouveau besoin.
              </h3>
              <p className="mt-5 max-w-2xl text-base leading-8 text-white/75">
                Selon votre profil, il est possible d’inclure une trésorerie
                supplémentaire dans le nouveau prêt afin de financer un projet
                ou de faire face à des dépenses ponctuelles.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {treasuryUses.map((item) => (
                <div
                  key={item}
                  className="rounded-2xl border border-white/10 bg-white/5 px-5 py-5 text-sm font-medium text-white/90 backdrop-blur transition hover:bg-white/8"
                >
                  {item}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-18 md:px-8 lg:px-10">
        <div className="max-w-3xl">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-amber-600">
            Notre accompagnement
          </p>
          <h2 className="mt-4 text-3xl font-semibold tracking-tight text-neutral-950 md:text-4xl">
            Des solutions adaptées à votre situation financière.
          </h2>
          <p className="mt-5 text-base leading-8 text-neutral-600">
            Nous pouvons vous proposer différentes formules de regroupement de
            prêts selon vos besoins et votre profil : regroupement de crédits à
            la consommation, prêt immobilier, avec ou sans garantie.
          </p>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {benefits.map((item) => {
            const Icon = item.icon;

            return (
              <article
                key={item.title}
                className="group rounded-[28px] border border-black/5 bg-white p-6 shadow-[0_14px_50px_rgba(0,0,0,0.05)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_22px_70px_rgba(0,0,0,0.08)]"
              >
                <div className="inline-flex rounded-2xl bg-gradient-to-br from-amber-100 to-orange-100 p-3 text-amber-700">
                  <Icon className="h-5 w-5" />
                </div>

                <h3 className="mt-5 text-xl font-semibold text-neutral-950">
                  {item.title}
                </h3>

                <p className="mt-3 text-sm leading-7 text-neutral-600">
                  {item.description}
                </p>
              </article>
            );
          })}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 pb-24 md:px-8 lg:px-10">
        <div className="rounded-[34px] border border-amber-100 bg-gradient-to-br from-amber-50 via-white to-orange-50 p-8 shadow-[0_20px_70px_rgba(245,158,11,0.08)] md:p-10">
          <div className="grid gap-8 lg:grid-cols-[1fr_0.9fr] lg:items-center">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-amber-700">
                À retenir
              </p>
              <h2 className="mt-4 text-3xl font-semibold tracking-tight text-neutral-950 md:text-4xl">
                Une solution utile, à étudier avec précision.
              </h2>
              <p className="mt-5 text-base leading-8 text-neutral-600">
                Le regroupement de crédits doit être envisagé avec prudence et
                toujours en tenant compte de votre situation financière
                spécifique. L’accompagnement d’un courtier permet d’analyser
                votre dossier avec justesse et de rechercher la solution la plus
                cohérente pour votre projet.
              </p>
            </div>

            <div className="rounded-[28px] border border-black/5 bg-white p-6 shadow-[0_14px_50px_rgba(0,0,0,0.05)]">
              <p className="text-sm leading-7 text-neutral-600">
                N’hésitez pas à nous contacter pour en savoir plus sur le
                regroupement de crédit et sur les avantages qu’il peut offrir
                dans votre situation particulière.
              </p>

              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  href="/devis"
                  className="inline-flex items-center gap-2 rounded-full bg-amber-500 px-6 py-3 text-sm font-medium text-white transition hover:bg-amber-600"
                >
                  Demander une étude
                  <ArrowRight className="h-4 w-4" />
                </Link>

                <Link
                  href="/pret-immobilier"
                  className="inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-white px-6 py-3 text-sm font-medium text-neutral-700 transition hover:bg-neutral-50"
                >
                  Voir nos services
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}