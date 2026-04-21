import Container from "@/components/layout/Container";

export default function ServicesSection() {
  return (
    <section className="py-20">
      <Container>
        <div className="mb-10 max-w-2xl">
          <h2 className="text-3xl font-semibold tracking-tight">Nos expertises</h2>
          <p className="mt-4 text-neutral-600">
            Un accompagnement structuré pour chaque étape de votre financement.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          <div className="rounded-3xl border border-black/5 p-6">
            <h3 className="text-xl font-medium">Prêt immobilier</h3>
            <p className="mt-3 text-neutral-600">
              Résidence principale, investissement locatif ou primo-accession.
            </p>
          </div>

          <div className="rounded-3xl border border-black/5 p-6">
            <h3 className="text-xl font-medium">Rachat de crédit</h3>
            <p className="mt-3 text-neutral-600">
              Rééquilibrez vos mensualités et améliorez votre confort financier.
            </p>
          </div>

          <div className="rounded-3xl border border-black/5 p-6">
            <h3 className="text-xl font-medium">Assurance emprunteur</h3>
            <p className="mt-3 text-neutral-600">
              Réduisez le coût global de votre prêt grâce à une couverture adaptée.
            </p>
          </div>
        </div>
      </Container>
    </section>
  );
}