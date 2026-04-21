import Container from "@/components/layout/Container";

export default function ProcessSection() {
  return (
    <section className="py-20">
      <Container>
        <div className="mb-10 max-w-2xl">
          <h2 className="text-3xl font-semibold tracking-tight">Un parcours simple en 3 étapes</h2>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          <div className="rounded-3xl bg-neutral-50 p-6">
            <p className="text-sm text-neutral-500">01</p>
            <h3 className="mt-2 text-xl font-medium">Analyse du projet</h3>
            <p className="mt-3 text-neutral-600">Étude de votre situation et de vos objectifs.</p>
          </div>

          <div className="rounded-3xl bg-neutral-50 p-6">
            <p className="text-sm text-neutral-500">02</p>
            <h3 className="mt-2 text-xl font-medium">Négociation</h3>
            <p className="mt-3 text-neutral-600">Recherche des meilleures conditions auprès des partenaires.</p>
          </div>

          <div className="rounded-3xl bg-neutral-50 p-6">
            <p className="text-sm text-neutral-500">03</p>
            <h3 className="mt-2 text-xl font-medium">Accompagnement</h3>
            <p className="mt-3 text-neutral-600">Suivi jusqu’à la concrétisation de votre dossier.</p>
          </div>
        </div>
      </Container>
    </section>
  );
}