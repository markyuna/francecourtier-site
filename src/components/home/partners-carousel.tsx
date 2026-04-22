"use client";

import Image from "next/image";

const logos = [
  "/partners/banque-populaire.png",
  "/partners/banque-postale.png",
  "/partners/bcp.png",
  "/partners/bnp.png",
  "/partners/bred.png",
  "/partners/caisse.png",
  "/partners/cfcal.png",
  "/partners/cgi.png",
  "/partners/ckv.png",
  "/partners/cmt.png",
  "/partners/creatis.png",
  "/partners/credit-agricole.png",
  "/partners/credit-du-nord.png",
  "/partners/creditlift.png",
  "/partners/credit-municipal.png",
  "/partners/credit-mutuel.png",
  "/partners/fortuneo.png",
  "/partners/hsbc.png",
  "/partners/kolb.png",
  "/partners/lcl.png",
  "/partners/mmb.png",
  "/partners/sbe.png",
  "/partners/sg.png",
  "/partners/sofiap.png",
  "/partners/sygma.png",
  "/partners/younited.png",
];

export default function PartnersCarousel() {
  return (
    <section className="relative overflow-hidden py-14">
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-white via-transparent to-white z-10" />

      <div className="space-y-6">
        {/* Línea 1 (izquierda → derecha) */}
        <div className="flex w-max animate-marquee gap-10">
          {[...logos, ...logos].map((logo, i) => (
            <div key={i} className="relative h-12 w-[140px] shrink-0">
              <Image
                src={logo}
                alt="partner"
                fill
                className="object-contain opacity-80 grayscale hover:grayscale-0 hover:opacity-100 transition"
                sizes="140px"
              />
            </div>
          ))}
        </div>

        {/* Línea 2 (derecha → izquierda) */}
        <div className="flex w-max animate-marquee-reverse gap-10">
          {[...logos, ...logos].map((logo, i) => (
            <div key={i} className="relative h-12 w-[140px] shrink-0">
              <Image
                src={logo}
                alt="partner"
                fill
                className="object-contain opacity-80 grayscale hover:grayscale-0 hover:opacity-100 transition"
                sizes="140px"
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}