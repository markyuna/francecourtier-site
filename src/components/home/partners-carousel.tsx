"use client";

import Image from "next/image";
import {motion} from "framer-motion";

import Container from "@/components/layout/Container";
import WordReveal from "@/components/home/WordReveal";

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

function Logo({logo}: {logo: string}) {
  const name = logo.split("/").pop()?.replace(".png", "").replace(/-/g, " ") ?? "partenaire";

  return (
    <div className="group relative h-16 w-[160px] shrink-0 rounded-2xl border border-black/5 bg-white/80 px-4 shadow-sm backdrop-blur transition duration-300 hover:-translate-y-1 hover:border-amber-200 hover:shadow-[0_14px_35px_rgba(245,158,11,0.18)]">
      <Image
        src={logo}
        alt={`Partenaire ${name}`}
        fill
        className="object-contain p-3 opacity-70 grayscale transition duration-300 group-hover:scale-110 group-hover:opacity-100 group-hover:grayscale-0"
        sizes="160px"
      />
    </div>
  );
}

const fade =
  "[mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]";

export default function PartnersCarousel() {
  return (
    <section className="relative overflow-hidden py-16 md:py-20">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-[linear-gradient(to_bottom,#ffffff,#fffaf2,#ffffff)]" />
        <div className="animate-float-slow absolute left-1/4 top-4 h-48 w-48 rounded-full bg-amber-200/30 blur-3xl" />
        <div className="animate-float-slower absolute right-1/4 bottom-4 h-48 w-48 rounded-full bg-sky-200/25 blur-3xl" />
      </div>

      <Container className="relative z-10">
        <div className="mx-auto mb-10 max-w-2xl text-center">
          <motion.p
            initial={{opacity: 0, y: 10}}
            whileInView={{opacity: 1, y: 0}}
            viewport={{once: true}}
            className="text-xs font-semibold uppercase tracking-[0.24em] text-amber-700"
          >
            Nos partenaires
          </motion.p>
          <h2 className="mt-3 text-2xl font-semibold tracking-tight text-neutral-950 md:text-4xl">
            <WordReveal text="Des partenaires financiers" />{" "}
            <WordReveal text="de confiance." className="text-gradient-animated" delay={0.2} />
          </h2>
        </div>
      </Container>

      <div className={`relative z-10 space-y-5 ${fade}`}>
        <div className="flex w-max animate-marquee gap-6 hover:[animation-play-state:paused]">
          {[...logos, ...logos].map((logo, i) => (
            <Logo key={i} logo={logo} />
          ))}
        </div>

        <div className="flex w-max animate-marquee-reverse gap-6 hover:[animation-play-state:paused]">
          {[...logos, ...logos].map((logo, i) => (
            <Logo key={i} logo={logo} />
          ))}
        </div>
      </div>
    </section>
  );
}
