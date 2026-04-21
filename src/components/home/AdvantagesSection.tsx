import Container from "@/components/layout/Container";

export default function AdvantagesSection() {
  return (
    <section className="py-20">
      <Container>
        <div className="mb-10 max-w-2xl">
          <h2 className="text-3xl font-semibold tracking-tight">Pourquoi choisir France Courtier</h2>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-3xl border border-black/5 p-6">Gain de temps</div>
          <div className="rounded-3xl border border-black/5 p-6">Conseil personnalisé</div>
          <div className="rounded-3xl border border-black/5 p-6">Vision claire de votre financement</div>
          <div className="rounded-3xl border border-black/5 p-6">Accompagnement humain et réactif</div>
        </div>
      </Container>
    </section>
  );
}