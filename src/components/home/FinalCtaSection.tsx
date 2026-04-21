import Container from "@/components/layout/Container";
import {Link} from "@/i18n/navigation";

export default function FinalCtaSection() {
  return (
    <section className="py-24">
      <Container>
        <div className="rounded-[2rem] bg-neutral-950 px-6 py-14 text-white md:px-10">
          <div className="max-w-2xl">
            <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">
              Donnez à votre projet immobilier un accompagnement à la hauteur.
            </h2>
            <p className="mt-4 text-neutral-300">
              Parlez-nous de votre besoin et recevez une première étude personnalisée.
            </p>

            <div className="mt-8">
              <Link
                href="/contact"
                className="inline-flex rounded-full bg-white px-6 py-3 text-sm font-medium text-neutral-950"
              >
                Demander mon étude gratuite
              </Link>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}