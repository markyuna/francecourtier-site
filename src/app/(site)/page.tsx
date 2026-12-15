import type {Metadata} from "next";
import HeroSection from "@/components/home/HeroSection";
import PartnersCarousel from "@/components/home/partners-carousel";
import ServicesSection from "@/components/home/ServicesSection";
import ProcessSection from "@/components/home/ProcessSection";
import AdvantagesSection from "@/components/home/AdvantagesSection";
import TestimonialsSection from "@/components/home/TestimonialsSection";
import FinalCtaSection from "@/components/home/FinalCtaSection";
import JsonLd from "@/components/seo/JsonLd";
import {organizationJsonLd} from "@/lib/site";

export const metadata: Metadata = {
  title: {absolute: "France Courtier : prêt immobilier, rachat de crédit et assurance emprunteur"},
  description:
    "Prêt immobilier, rachat de crédits et assurance emprunteur : France Courtier, courtier à Lille, étudie votre projet gratuitement et négocie pour vous auprès des banques.",
  alternates: {canonical: "/"},
};

export default function HomePage() {
  return (
    <>
      <JsonLd data={organizationJsonLd()} />
      <HeroSection />
      <ServicesSection />
      <ProcessSection />
      <AdvantagesSection />
      <PartnersCarousel />
      <TestimonialsSection />
      <FinalCtaSection />
    </>
  );
}