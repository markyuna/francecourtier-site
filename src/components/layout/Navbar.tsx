"use client";

import {useTranslations} from "next-intl";
import Container from "@/components/layout/Container";
import {Link} from "@/i18n/navigation";

export default function Navbar() {
  const t = useTranslations("Navbar");

  return (
    <header className="sticky top-0 z-50 border-b border-black/5 bg-white/90 backdrop-blur">
      <Container className="flex h-20 items-center justify-between">
        <Link href="/" className="text-lg font-semibold tracking-tight">
          France Courtier
        </Link>

        <nav className="hidden items-center gap-6 md:flex">
          <Link href="/">{t("home")}</Link>
          <Link href="/a-propos">{t("about")}</Link>
          <Link href="/pret-immobilier">{t("mortgage")}</Link>
          <Link href="/rachat-credit">{t("refinancing")}</Link>
          <Link href="/assurance-emprunteur">{t("insurance")}</Link>
          <Link href="/contact">{t("contact")}</Link>
        </nav>
      </Container>
    </header>
  );
}