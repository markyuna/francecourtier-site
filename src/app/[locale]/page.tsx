import {setRequestLocale} from "next-intl/server";
import HeroSection from "@/components/home/HeroSection";
import PartnersCarousel from "@/components/home/partners-carousel";
import ServicesSection from "@/components/home/ServicesSection";
import ProcessSection from "@/components/home/ProcessSection";
import AdvantagesSection from "@/components/home/AdvantagesSection";
import TestimonialsSection from "@/components/home/TestimonialsSection";
import FinalCtaSection from "@/components/home/FinalCtaSection";

type Props = {
  params: Promise<{locale: string}>;
};

export default async function HomePage({params}: Props) {
  const {locale} = await params;

  setRequestLocale(locale);

  return (
    <>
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