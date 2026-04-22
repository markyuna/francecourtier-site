// src/app/[locale]/devis/page.tsx
import {setRequestLocale} from "next-intl/server";

import Container from "@/components/layout/Container";
import DevisForm from "@/components/devis/DevisForm";

type Props = {
  params: Promise<{locale: string}>;
};

export default async function DevisPage({params}: Props) {
  const {locale} = await params;

  setRequestLocale(locale);

  return (
    <main className="bg-[linear-gradient(to_bottom,#fffaf5,#fff7f1,#ffffff)] py-10 md:py-14">
      <Container>
        <div className="mx-auto mb-10 max-w-3xl text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.22em] text-neutral-500">
            Étude gratuite
          </p>

          <h1 className="mt-4 text-4xl font-semibold tracking-tight text-neutral-950 md:text-5xl">
            Déposez votre dossier simplement et recevez une première étude personnalisée.
          </h1>

          <p className="mt-4 text-base leading-7 text-neutral-600 md:text-lg">
            Transmettez vos informations et vos documents en toute sécurité pour obtenir
            une analyse rapide de votre projet.
          </p>
        </div>

        <DevisForm />
      </Container>
    </main>
  );
}