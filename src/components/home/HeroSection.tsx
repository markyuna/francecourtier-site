import Container from "@/components/layout/Container";
import {Link} from "@/i18n/navigation";

export default function HeroSection() {
  return (
    <section className="relative overflow-hidden py-24 md:py-32">
      <Container>
        <div className="max-w-3xl">
          <span className="mb-6 inline-flex rounded-full border border-black/10 px-4 py-2 text-sm text-neutral-600">
            Courtage en financement immobilier
          </span>

          <h1 className="text-4xl font-semibold tracking-tight text-neutral-950 md:text-6xl">
            Optimisez votre financement avec un accompagnement clair, humain et stratégique.
          </h1>

          <p className="mt-6 max-w-2xl text-lg leading-8 text-neutral-600">
            France Courtier vous accompagne dans vos projets de prêt immobilier,
            rachat de crédit et assurance emprunteur avec une approche sur mesure.
          </p>

          <div className="mt-10 flex flex-col gap-4 sm:flex-row">
            <Link href="/fr/contact"
              className="inline-flex items-center justify-center rounded-full bg-neutral-950 px-6 py-3 text-sm font-medium text-white"
            >
              Obtenir mon étude gratuite
            </Link>
            <a
              href="tel:+33628906130"
              className="inline-flex items-center justify-center rounded-full border border-black/10 px-6 py-3 text-sm font-medium text-neutral-900"
            >
              Être rappelé
            </a>
          </div>
        </div>
      </Container>
    </section>
  );
}