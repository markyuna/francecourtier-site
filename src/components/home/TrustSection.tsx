import Container from "@/components/layout/Container";

export default function TrustSection() {
  return (
    <section className="py-12">
      <Container>
        <div className="grid gap-4 rounded-3xl border border-black/5 p-6 md:grid-cols-3">
          <div>
            <p className="text-2xl font-semibold">90+</p>
            <p className="text-neutral-600">avis clients</p>
          </div>
          <div>
            <p className="text-2xl font-semibold">48h</p>
            <p className="text-neutral-600">pour une première étude</p>
          </div>
          <div>
            <p className="text-2xl font-semibold">Sur mesure</p>
            <p className="text-neutral-600">accompagnement personnalisé</p>
          </div>
        </div>
      </Container>
    </section>
  );
}