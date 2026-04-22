import Image from "next/image";
import {setRequestLocale} from "next-intl/server";
import {
  ArrowRight,
  BadgeCheck,
  Banknote,
  CheckCircle2,
  FileCheck2,
  HeartHandshake,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

import Container from "@/components/layout/Container";
import {Link} from "@/i18n/navigation";

type Props = {
  params: Promise<{locale: string}>;
};

const advantages = [
  {
    title: "Expertise dédiée",
    description:
      "Nous analysons votre contrat actuel, votre profil et les exigences de la banque pour identifier une solution plus avantageuse, sans compromis sur la qualité des garanties.",
    icon: BadgeCheck,
  },
  {
    title: "Conditions optimisées",
    description:
      "Grâce à notre réseau de partenaires, nous recherchons des conditions plus compétitives afin de réduire le coût global de votre assurance emprunteur.",
    icon: Banknote,
  },
  {
    title: "Traitement fluide",
    description:
      "Nos équipes vous accompagnent avec méthode et réactivité pour simplifier les démarches et accélérer la mise en place de votre nouveau contrat.",
    icon: FileCheck2,
  },
  {
    title: "Accompagnement sur mesure",
    description:
      "Vous bénéficiez d’un suivi clair, humain et personnalisé à chaque étape, de l’étude de votre dossier jusqu’à la finalisation.",
    icon: HeartHandshake,
  },
];

const guarantees = [
  "Analyse complète de votre contrat actuel",
  "Étude personnalisée selon votre profil emprunteur",
  "Comparaison de solutions avec garanties équivalentes",
  "Accompagnement clair et transparent à chaque étape",
];

export default async function AssuranceEmprunteurPage({params}: Props) {
  const {locale} = await params;
  setRequestLocale(locale);

  return (
    <main className="relative overflow-hidden bg-[linear-gradient(180deg,#fffaf5_0%,#fff7f1_24%,#ffffff_54%,#fffaf6_100%)]">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute left-[-8%] top-[-5%] h-72 w-72 rounded-full bg-orange-200/30 blur-3xl md:h-96 md:w-96" />
        <div className="absolute right-[-10%] top-[12%] h-72 w-72 rounded-full bg-amber-200/30 blur-3xl md:h-[28rem] md:w-[28rem]" />
        <div className="absolute bottom-[-6%] left-[20%] h-72 w-72 rounded-full bg-rose-100/30 blur-3xl md:h-96 md:w-96" />
      </div>

      <section className="relative py-16 md:py-24">
        <Container>
          <div className="grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
            <div className="relative">
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-orange-200/70 bg-white/80 px-4 py-2 text-sm font-medium text-orange-700 shadow-[0_10px_30px_rgba(251,146,60,0.10)] backdrop-blur">
                <Sparkles className="h-4 w-4" />
                Assurance emprunteur
              </div>

              <h1 className="max-w-3xl text-4xl font-semibold leading-[1.05] tracking-[-0.03em] text-neutral-950 md:text-5xl xl:text-6xl">
                Protégez votre prêt avec une approche{" "}
                <span className="bg-gradient-to-r from-orange-500 via-amber-500 to-orange-400 bg-clip-text text-transparent">
                  plus élégante, plus claire et mieux optimisée
                </span>
                .
              </h1>

              <p className="mt-6 max-w-2xl text-base leading-8 text-neutral-600 md:text-lg">
                L’assurance emprunteur est essentielle pour sécuriser votre crédit
                immobilier en cas d’incapacité, d’invalidité ou de décès. Elle peut
                toutefois représenter une part importante du coût total du prêt. Chez
                France Courtier, nous vous aidons à rechercher une solution plus
                compétitive, avec un accompagnement précis et des garanties adaptées.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link
                  href="/contact"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-neutral-950 px-6 py-3.5 text-sm font-medium text-white shadow-[0_16px_40px_rgba(10,10,10,0.18)] transition hover:-translate-y-0.5 hover:bg-neutral-800"
                >
                  Demander une étude
                  <ArrowRight className="h-4 w-4" />
                </Link>

                <Link
                  href="/rachat-credit"
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-neutral-200 bg-white/80 px-6 py-3.5 text-sm font-medium text-neutral-800 backdrop-blur transition hover:-translate-y-0.5 hover:border-orange-200 hover:bg-white"
                >
                  Découvrir nos solutions
                </Link>
              </div>

              <div className="mt-8 grid gap-3 sm:grid-cols-3">
                <div className="rounded-2xl border border-white/70 bg-white/70 p-4 shadow-[0_10px_30px_rgba(15,23,42,0.06)] backdrop-blur">
                  <p className="text-xs font-medium uppercase tracking-[0.18em] text-neutral-400">
                    Objectif
                  </p>
                  <p className="mt-2 text-sm font-medium text-neutral-900">
                    Réduire le coût global de l’assurance
                  </p>
                </div>

                <div className="rounded-2xl border border-white/70 bg-white/70 p-4 shadow-[0_10px_30px_rgba(15,23,42,0.06)] backdrop-blur">
                  <p className="text-xs font-medium uppercase tracking-[0.18em] text-neutral-400">
                    Méthode
                  </p>
                  <p className="mt-2 text-sm font-medium text-neutral-900">
                    Comparaison sur mesure de solutions adaptées
                  </p>
                </div>

                <div className="rounded-2xl border border-white/70 bg-white/70 p-4 shadow-[0_10px_30px_rgba(15,23,42,0.06)] backdrop-blur">
                  <p className="text-xs font-medium uppercase tracking-[0.18em] text-neutral-400">
                    Approche
                  </p>
                  <p className="mt-2 text-sm font-medium text-neutral-900">
                    Conseil humain, transparent et réactif
                  </p>
                </div>
              </div>
            </div>

            <div className="relative">
              <div className="absolute -left-6 top-10 hidden h-24 w-24 rounded-full bg-orange-200/40 blur-2xl md:block" />
              <div className="absolute -right-6 bottom-10 hidden h-28 w-28 rounded-full bg-amber-200/40 blur-2xl md:block" />

              <div className="relative overflow-hidden rounded-[32px] border border-white/70 bg-white/60 p-2 shadow-[0_30px_80px_rgba(15,23,42,0.12)] backdrop-blur">
                <div className="relative overflow-hidden rounded-[26px]">
                  <Image
                    src="/images/rachat-credit/assuranceimmobilier.png"
                    alt="Assurance emprunteur"
                    width={1200}
                    height={900}
                    className="h-[420px] w-full object-cover md:h-[540px]"
                    priority
                  />

                  <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(10,10,10,0.05)_0%,rgba(10,10,10,0.14)_100%)]" />

                  <div className="absolute left-4 right-4 top-4 flex items-start justify-between gap-3">
                    <div className="rounded-full border border-white/30 bg-black/30 px-4 py-2 text-xs font-medium text-white backdrop-blur-md">
                      Accompagnement précis
                    </div>

                    <div className="rounded-full border border-white/30 bg-white/15 px-4 py-2 text-xs font-medium text-white backdrop-blur-md">
                      Solution sur mesure
                    </div>
                  </div>

                  <div className="absolute bottom-4 left-4 right-4">
                    <div className="rounded-[24px] border border-white/20 bg-black/35 p-5 text-white shadow-[0_10px_30px_rgba(0,0,0,0.16)] backdrop-blur-md">
                      <p className="text-xs font-medium uppercase tracking-[0.22em] text-white/65">
                        France Courtier
                      </p>
                      <p className="mt-2 text-lg font-semibold md:text-xl">
                        Une assurance emprunteur repensée avec plus de clarté,
                        d’équilibre et de maîtrise budgétaire.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="absolute bottom-4 left-4 right-4">
  <div className="rounded-[24px] border border-white/15 bg-black/40 p-5 text-white shadow-[0_10px_30px_rgba(0,0,0,0.16)] backdrop-blur-md">
    <p className="text-xs font-medium uppercase tracking-[0.22em] text-white/60">
      France Courtier
    </p>

    <p className="mt-2 text-lg font-semibold leading-snug md:text-xl">
      Une assurance emprunteur repensée avec plus de clarté, d’équilibre et de maîtrise budgétaire.
    </p>

    <div className="mt-4 flex items-start gap-3 rounded-2xl border border-white/10 bg-white/10 p-3">
      <div className="rounded-xl bg-orange-500/15 p-2 text-orange-300">
        <ShieldCheck className="h-4 w-4" />
      </div>
      <div>
        <p className="text-sm font-semibold text-white">
          Garanties conservées
        </p>
        <p className="mt-1 text-sm leading-6 text-white/75">
          Des solutions adaptées avec un niveau de protection cohérent avec votre contrat initial.
        </p>
      </div>
    </div>
  </div>
</div>
            </div>
          </div>
        </Container>
      </section>

      <section className="relative pb-8 md:pb-14">
        <Container>
          <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
            <div className="rounded-[32px] border border-black/5 bg-white/80 p-7 shadow-[0_20px_60px_rgba(15,23,42,0.06)] backdrop-blur md:p-8">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-orange-500">
                Plus d’informations
              </p>
              <h2 className="mt-4 text-2xl font-semibold tracking-[-0.02em] text-neutral-950 md:text-3xl">
                Une démarche pensée pour alléger le coût de votre crédit.
              </h2>
              <p className="mt-5 text-base leading-8 text-neutral-600">
                Le rachat d’assurance emprunteur consiste à remplacer votre contrat
                actuel par une offre plus compétitive, tout en conservant un niveau
                de garanties compatible avec les exigences de votre établissement
                prêteur. Cette démarche peut vous permettre d’optimiser vos
                mensualités et d’améliorer l’équilibre financier global de votre
                projet.
              </p>
              <p className="mt-4 text-base leading-8 text-neutral-600">
                Nous travaillons avec les principales compagnies d’assurance en
                France afin de vous proposer une étude précise, adaptée à votre
                situation personnelle, à votre profil et à la nature de votre prêt.
              </p>
            </div>

            <div className="overflow-hidden rounded-[32px] border border-black/5 bg-white/75 shadow-[0_20px_60px_rgba(15,23,42,0.06)] backdrop-blur">
              <div className="grid h-full md:grid-cols-[0.92fr_1.08fr]">
                <div className="relative min-h-[300px]">
                  <Image
                    src="/images/rachat-credit/pretimmobilier.jpg"
                    alt="Prêt immobilier"
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 100vw, 40vw"
                  />
                  <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(10,10,10,0.02)_0%,rgba(10,10,10,0.18)_100%)]" />
                </div>

                <div className="p-7 md:p-8">
                  <p className="text-xs font-semibold uppercase tracking-[0.22em] text-neutral-400">
                    Ce que nous mettons en place
                  </p>

                  <div className="mt-5 space-y-4">
                    {guarantees.map((item) => (
                      <div
                        key={item}
                        className="flex items-start gap-3 rounded-2xl border border-neutral-100 bg-white/80 p-4"
                      >
                        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-orange-500" />
                        <p className="text-sm leading-6 text-neutral-700">{item}</p>
                      </div>
                    ))}
                  </div>

                  <div className="mt-6 rounded-[24px] bg-neutral-950 p-5 text-white">
                    <p className="text-sm font-medium text-white/70">
                      Bénéficiez d’un accompagnement précis
                    </p>
                    <p className="mt-2 text-base leading-7 text-white">
                      N’hésitez pas à nous contacter pour en savoir plus sur nos
                      solutions liées à l’assurance emprunteur et à l’optimisation de
                      votre financement immobilier.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Container>
      </section>

      <section className="relative py-14 md:py-20">
        <Container>
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-orange-500">
              Les avantages de faire appel à France Courtier
            </p>
            <h2 className="mt-4 text-3xl font-semibold tracking-[-0.03em] text-neutral-950 md:text-4xl">
              Une expertise rassurante, pensée pour vous faire gagner en sérénité.
            </h2>
            <p className="mt-5 text-base leading-8 text-neutral-600 md:text-lg">
              Nous privilégions une approche claire, personnalisée et efficace, afin
              de vous orienter vers une solution adaptée à vos besoins réels.
            </p>
          </div>

          <div className="mt-12 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
            {advantages.map((item) => (
              <div
                key={item.title}
                className="group relative overflow-hidden rounded-[28px] border border-black/5 bg-white/80 p-6 shadow-[0_18px_50px_rgba(15,23,42,0.06)] backdrop-blur transition duration-300 hover:-translate-y-1 hover:shadow-[0_24px_70px_rgba(15,23,42,0.10)]"
              >
                <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-orange-400 via-amber-400 to-orange-300 opacity-80" />
                <div className="inline-flex rounded-2xl bg-orange-50 p-3 text-orange-500 transition group-hover:scale-105">
                  <item.icon className="h-5 w-5" />
                </div>

                <h3 className="mt-5 text-lg font-semibold text-neutral-950">
                  {item.title}
                </h3>
                <p className="mt-3 text-sm leading-7 text-neutral-600">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      <section className="relative pb-20 pt-4 md:pb-24">
        <Container>
          <div className="relative overflow-hidden rounded-[36px] border border-neutral-200/70 bg-neutral-950 px-6 py-10 text-white shadow-[0_30px_90px_rgba(15,23,42,0.18)] md:px-10 md:py-14">
            <div className="absolute left-[-10%] top-[-20%] h-56 w-56 rounded-full bg-orange-500/20 blur-3xl" />
            <div className="absolute bottom-[-20%] right-[-8%] h-64 w-64 rounded-full bg-amber-400/15 blur-3xl" />

            <div className="relative mx-auto max-w-3xl text-center">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-orange-300">
                Transparence & accompagnement
              </p>

              <h2 className="mt-4 text-3xl font-semibold tracking-[-0.03em] md:text-4xl">
                Une relation fondée sur la clarté, la confiance et la précision.
              </h2>

              <p className="mt-5 text-base leading-8 text-white/75 md:text-lg">
                Chez France Courtier, nous vous expliquons de manière lisible les
                options qui s’offrent à vous, les conditions proposées et les points
                essentiels à comparer. Notre rôle est de vous conseiller avec
                honnêteté, pour vous aider à prendre une décision éclairée.
              </p>

              <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                <Link
                  href="/contact"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-6 py-3.5 text-sm font-medium text-neutral-950 transition hover:-translate-y-0.5 hover:bg-orange-50"
                >
                  Nous contacter
                  <ArrowRight className="h-4 w-4" />
                </Link>

                <Link
                  href="/rachat-credit"
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-white/15 bg-white/5 px-6 py-3.5 text-sm font-medium text-white backdrop-blur transition hover:-translate-y-0.5 hover:bg-white/10"
                >
                  Explorer nos services
                </Link>
              </div>
            </div>
          </div>
        </Container>
      </section>
    </main>
  );
}