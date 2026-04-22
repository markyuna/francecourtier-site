import {setRequestLocale} from "next-intl/server";
import {
  ArrowRight,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

import ContactForm from "@/components/contact/ContactForm";
import Container from "@/components/layout/Container";

type Props = {
  params: Promise<{locale: string}>;
};

const contactDetails = [
  {
    title: "Téléphone",
    value: "06 28 90 61 30",
    href: "tel:+33628906130",
    icon: Phone,
  },
  {
    title: "E-mail",
    value: "contact@francecourtier.fr",
    href: "mailto:contact@francecourtier.fr",
    icon: Mail,
  },
  {
    title: "Adresse",
    value: "Lille 59000",
    href: "https://maps.google.com/?q=Lille+59000",
    icon: MapPin,
  },
];

const highlights = [
  "Accompagnement réactif et personnalisé",
  "Étude claire de votre situation",
  "Solutions sur mesure selon votre projet",
];

export default async function ContactPage({params}: Props) {
  const {locale} = await params;
  setRequestLocale(locale);

  return (
    <main className="relative overflow-hidden bg-[linear-gradient(180deg,#fffaf7_0%,#fff6ef_42%,#ffffff_100%)] py-16 md:py-24">
      {/* BACKGROUND GLOW */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-[-8rem] top-[-5rem] h-[18rem] w-[18rem] rounded-full bg-[#f4c7a1]/30 blur-3xl" />
        <div className="absolute right-[-6rem] top-[20%] h-[20rem] w-[20rem] rounded-full bg-[#f7dcc4]/40 blur-3xl" />
        <div className="absolute bottom-[-8rem] left-1/2 h-[18rem] w-[18rem] -translate-x-1/2 rounded-full bg-[#fde9d8]/50 blur-3xl" />
      </div>

      <Container className="relative z-10">
        <div className="grid gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:items-start">
          
          {/* ================= FORMULAIRE (LEFT) ================= */}
          <div className="lg:sticky lg:top-24">
            <div className="relative overflow-hidden rounded-[32px] border border-white/70 bg-white/85 p-6 shadow-[0_24px_80px_rgba(15,23,42,0.10)] backdrop-blur md:p-8">
              
              {/* glow inside card */}
              <div className="pointer-events-none absolute inset-0">
                <div className="absolute right-0 top-0 h-32 w-32 rounded-full bg-[#f7d9c0]/50 blur-3xl" />
                <div className="absolute bottom-0 left-0 h-28 w-28 rounded-full bg-[#fdebdc]/60 blur-3xl" />
              </div>

              <div className="relative z-10 mb-6">
                <p className="mb-2 text-sm font-semibold uppercase tracking-[0.20em] text-[#b56b37]">
                  Contactez-nous
                </p>
                <h2 className="text-2xl font-semibold tracking-[-0.03em] text-neutral-950 md:text-3xl">
                  Parlez-nous de votre projet
                </h2>
                <p className="mt-3 text-sm leading-7 text-neutral-600 md:text-base">
                  Remplissez le formulaire ci-dessous. Nous revenons vers vous rapidement avec une réponse claire et adaptée à votre besoin.
                </p>
              </div>

              <ContactForm />
            </div>
          </div>

          {/* ================= CONTENU (RIGHT) ================= */}
          <div className="space-y-8">
            
            {/* badge */}
            <div className="inline-flex items-center gap-2 rounded-full border border-[#d6b08b]/40 bg-white/70 px-4 py-2 text-sm font-medium text-[#9a6235] shadow-sm backdrop-blur">
              <Sparkles className="h-4 w-4" />
              Contact France Courtier
            </div>

            {/* title */}
            <div className="max-w-2xl space-y-5">
              <h1 className="text-4xl font-semibold tracking-[-0.04em] text-neutral-950 md:text-5xl md:leading-[1.05]">
                Vous souhaitez être accompagné pour votre projet ?
              </h1>

              <p className="max-w-xl text-base leading-8 text-neutral-600 md:text-lg">
                Contactez-nous pour bénéficier d’un accompagnement précis, humain et efficace. Chaque demande est étudiée avec attention afin de vous orienter vers la meilleure solution.
              </p>
            </div>

            {/* highlights */}
            <div className="grid gap-4 sm:grid-cols-3">
              {highlights.map((item) => (
                <div
                  key={item}
                  className="rounded-2xl border border-white/70 bg-white/75 p-4 shadow-[0_10px_30px_rgba(15,23,42,0.06)] backdrop-blur"
                >
                  <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#fff3e8] text-[#c97b42]">
                    <ShieldCheck className="h-5 w-5" />
                  </div>
                  <p className="text-sm font-medium leading-6 text-neutral-700">
                    {item}
                  </p>
                </div>
              ))}
            </div>

            {/* coordonnées */}
            <div className="rounded-[28px] border border-white/70 bg-white/80 p-6 shadow-[0_20px_60px_rgba(15,23,42,0.08)] backdrop-blur md:p-8">
              <div className="mb-4">
                <p className="text-lg font-semibold text-neutral-900">
                  Samya MARSAOUI by France Courtier
                </p>
                <p className="text-sm text-neutral-500">
                  Lille 59000
                </p>
              </div>

              <div className="space-y-4">
                {contactDetails.map((item) => {
                  const Icon = item.icon;

                  return (
                    <a
                      key={item.title}
                      href={item.href}
                      target={item.title === "Adresse" ? "_blank" : undefined}
                      rel={item.title === "Adresse" ? "noreferrer" : undefined}
                      className="group flex items-center justify-between rounded-2xl border border-neutral-200/70 bg-white px-4 py-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#e3b891] hover:shadow-[0_12px_30px_rgba(201,121,63,0.10)]"
                    >
                      <div className="flex items-center gap-4">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#fff5ec] text-[#c9793f]">
                          <Icon className="h-5 w-5" />
                        </div>
                        <div>
                          <p className="text-xs uppercase tracking-[0.16em] text-neutral-400">
                            {item.title}
                          </p>
                          <p className="text-sm font-medium text-neutral-800 md:text-base">
                            {item.value}
                          </p>
                        </div>
                      </div>

                      <ArrowRight className="h-4 w-4 text-neutral-400 transition-transform duration-300 group-hover:translate-x-1 group-hover:text-[#c9793f]" />
                    </a>
                  );
                })}
              </div>
            </div>
          </div>

        </div>
      </Container>
    </main>
  );
}