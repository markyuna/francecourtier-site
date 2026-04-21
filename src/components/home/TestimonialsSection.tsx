import Container from "@/components/layout/Container";

export default function TestimonialsSection() {
  return (
    <section className="py-20">
      <Container>
        <div className="mb-10 max-w-2xl">
          <h2 className="text-3xl font-semibold tracking-tight">Ils nous ont fait confiance</h2>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          <div className="rounded-3xl bg-neutral-50 p-6">
            <p className="text-neutral-700">
              “Accompagnement très professionnel, rapide et rassurant du début à la fin.”
            </p>
          </div>
          <div className="rounded-3xl bg-neutral-50 p-6">
            <p className="text-neutral-700">
              “Nous avons été conseillés avec beaucoup de clarté et de disponibilité.”
            </p>
          </div>
          <div className="rounded-3xl bg-neutral-50 p-6">
            <p className="text-neutral-700">
              “Une vraie écoute et un excellent suivi pour notre projet immobilier.”
            </p>
          </div>
        </div>
      </Container>
    </section>
  );
}