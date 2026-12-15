import Image from "next/image";
import Link from "next/link";
import {ArrowRight, Mail, MapPin, Phone} from "lucide-react";

import Container from "@/components/layout/Container";

const services = [
  {href: "/pret-immobilier", label: "Prêt immobilier"},
  {href: "/rachat-credit", label: "Rachat de crédit"},
  {href: "/assurance-emprunteur", label: "Assurance emprunteur"},
  {href: "/courtier-credit-immobilier-lille", label: "Courtier à Lille"},
  {href: "/guides", label: "Guides pratiques"},
];

const company = [
  {href: "/a-propos", label: "À propos"},
  {href: "/avis", label: "Avis clients"},
  {href: "/simulateur", label: "Simulateur d’éligibilité"},
  {href: "/devis", label: "Demander un devis"},
  {href: "/partenaires", label: "Devenir partenaire"},
  {href: "/contact", label: "Contact"},
];

const linkClass =
  "text-neutral-600 transition-colors duration-200 hover:text-neutral-950";

const headingClass =
  "text-[11px] font-semibold uppercase tracking-[0.18em] text-neutral-400";

export default function Footer() {
  return (
    <footer className="border-t border-black/5 bg-neutral-50">
      <Container className="pt-14 pb-8 md:pt-16">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-5">
            <Link
              href="/"
              aria-label="France Courtier - Retour à l’accueil"
              className="relative block h-12 w-[180px]"
            >
              <Image
                src="/images/logos/logo.png"
                alt="France Courtier"
                fill
                sizes="180px"
                className="object-contain object-left"
              />
            </Link>

            <p className="mt-5 max-w-sm text-sm leading-relaxed text-neutral-600">
              Courtier en crédit immobilier à Lille. Nous négocions pour vous les
              meilleures conditions de financement, de rachat de crédit et
              d’assurance emprunteur.
            </p>

            <Link
              href="/devis"
              className="group mt-6 inline-flex items-center gap-2 rounded-full bg-neutral-950 px-5 py-3 text-sm font-medium text-white shadow-[0_14px_30px_rgba(17,17,17,0.12)] transition hover:-translate-y-0.5 hover:bg-neutral-800"
            >
              Étude gratuite
              <ArrowRight
                size={16}
                className="transition-transform duration-200 group-hover:translate-x-0.5"
              />
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-10 sm:grid-cols-3 lg:col-span-7 lg:pl-8">
            <nav aria-label="Services">
              <h3 className={headingClass}>Services</h3>
              <ul className="mt-5 flex flex-col gap-3 text-sm">
                {services.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className={linkClass}>
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <nav aria-label="Le cabinet">
              <h3 className={headingClass}>Le cabinet</h3>
              <ul className="mt-5 flex flex-col gap-3 text-sm">
                {company.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className={linkClass}>
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="col-span-2 sm:col-span-1">
              <h3 className={headingClass}>Contact</h3>
              <ul className="mt-5 flex flex-col gap-3 text-sm">
                <li>
                  <a
                    href="tel:+33628906130"
                    className={`${linkClass} inline-flex items-center gap-2.5`}
                  >
                    <Phone size={15} className="shrink-0 text-neutral-400" />
                    06 28 90 61 30
                  </a>
                </li>
                <li>
                  <a
                    href="mailto:contact@francecourtier.fr"
                    className={`${linkClass} inline-flex items-center gap-2.5 break-all`}
                  >
                    <Mail size={15} className="shrink-0 text-neutral-400" />
                    contact@francecourtier.fr
                  </a>
                </li>
                <li className="inline-flex items-center gap-2.5 text-neutral-600">
                  <MapPin size={15} className="shrink-0 text-neutral-400" />
                  Lille, Hauts-de-France
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-black/5 pt-6 text-xs text-neutral-500 md:flex-row md:items-center md:justify-between">
          <p>© {new Date().getFullYear()} France Courtier. Tous droits réservés.</p>
          <nav aria-label="Informations légales" className="flex gap-5">
            <Link href="/mentions-legales" className="transition-colors hover:text-neutral-950">
              Mentions légales
            </Link>
            <Link
              href="/politique-de-confidentialite"
              className="transition-colors hover:text-neutral-950"
            >
              Confidentialité
            </Link>
          </nav>
        </div>

        <p className="mt-4 text-xs leading-relaxed text-neutral-400">
          Un crédit vous engage et doit être remboursé. Vérifiez vos capacités de remboursement
          avant de vous engager.
        </p>
      </Container>
    </footer>
  );
}
