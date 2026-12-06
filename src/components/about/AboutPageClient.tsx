"use client";

import type {ReactNode} from "react";
import {useEffect, useMemo, useRef, useState} from "react";
import {
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  CheckCircle2,
  Eye,
  FileSearch,
  FileSignature,
  Route,
  SlidersHorizontal,
  Handshake,
  HeartHandshake,
  ShieldCheck,
  Sparkles,
  LucideIcon,
  Stars,
} from "lucide-react";

import WordReveal from "@/components/home/WordReveal";

export type AboutStatItem = {
  readonly value: number;
  readonly suffix: string;
  readonly label: string;
};

export type AboutTextItem = {
  readonly title: string;
  readonly text: string;
};

export type AboutAdvantage = {
  readonly title: string;
  readonly paragraphs: readonly string[];
  readonly points: readonly string[];
};

export type AboutPageContent = {
  readonly eyebrow: string;
  readonly title: string;
  readonly description: string;
  readonly introLabel: string;
  readonly introTitle: string;
  readonly introParagraphs: readonly string[];
  readonly highlightTitle: string;
  readonly highlightText: string;
  readonly brandQuote: string;
  readonly expertiseLabel: string;
  readonly methodLabel: string;
  readonly trustLabel: string;
  readonly contactLabel: string;
  readonly metricsLabel: string;
  readonly advantagesLabel: string;
  readonly advantagesTitle: string;
  readonly advantagesDescription: string;
  readonly advantages: readonly AboutAdvantage[];
  readonly pillarsTitle: string;
  readonly pillarsDescription: string;
  readonly pillars: readonly AboutTextItem[];
  readonly processTitle: string;
  readonly processDescription: string;
  readonly process: readonly AboutTextItem[];
  readonly stats: readonly AboutStatItem[];
  readonly valuesTitle: string;
  readonly values: readonly string[];
  readonly ctaTitle: string;
  readonly ctaText: string;
  readonly ctaButton: string;
};

type Props = {
  content: AboutPageContent;
};

const pillarIcons = [Building2, Handshake, ShieldCheck] as const;
const processIcons = [FileSearch, Handshake, FileSignature, HeartHandshake] as const;
const advantageIcons = [SlidersHorizontal, Eye, Route] as const;

const accents = [
  "from-amber-400 to-orange-500",
  "from-emerald-400 to-teal-500",
  "from-sky-400 to-indigo-500",
] as const;

/** Word-by-word title whose last words use the animated gradient. */
function SplitTitle({text, tail = 2}: {text: string; tail?: number}) {
  const words = text.split(" ");
  const lead = words.slice(0, Math.max(words.length - tail, 0)).join(" ");
  const end = words.slice(-tail).join(" ");

  return (
    <>
      {lead ? <WordReveal text={lead} /> : null}
      {lead ? " " : null}
      <WordReveal text={end} className="text-gradient-animated" delay={0.2} />
    </>
  );
}

function fadeUp(delay = 0) {
  return {
    initial: {opacity: 0, y: 34},
    whileInView: {opacity: 1, y: 0},
    transition: {
      duration: 0.78,
      delay,
      ease: [0.22, 1, 0.36, 1] as const,
    },
    viewport: {once: true, amount: 0.2},
  };
}

function SectionEyebrow({
  icon: Icon,
  label,
  dark = false,
}: {
  icon: LucideIcon;
  label: string;
  dark?: boolean;
}) {
  return (
    <div
      className={[
        "inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium backdrop-blur-xl",
        dark
          ? "border border-white/15 bg-white/8 text-[#e4c78b] shadow-[0_10px_30px_rgba(0,0,0,0.18)]"
          : "border border-[#c7a15b]/20 bg-white/82 text-[#8b6a2d] shadow-[0_10px_30px_rgba(199,161,91,0.08)]",
      ].join(" ")}
    >
      <Icon className="h-4 w-4" />
      <span>{label}</span>
    </div>
  );
}

function GoldLine({
  className = "",
  delay = 0,
}: {
  className?: string;
  delay?: number;
}) {
  return (
    <motion.div
      initial={{scaleX: 0, opacity: 0}}
      whileInView={{scaleX: 1, opacity: 1}}
      viewport={{once: true, amount: 0.8}}
      transition={{duration: 0.95, delay, ease: [0.22, 1, 0.36, 1]}}
      className={`origin-left h-px bg-gradient-to-r from-transparent via-[#c7a15b] to-transparent ${className}`}
    />
  );
}

function Reveal({
  children,
  delay = 0,
  className = "",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <motion.div className={className} {...fadeUp(delay)}>
      {children}
    </motion.div>
  );
}

function Counter({
  value,
  suffix,
  duration = 1.5,
}: {
  value: number;
  suffix?: string;
  duration?: number;
}) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const isInView = useInView(ref, {once: true, amount: 0.9});
  const motionValue = useMotionValue(0);
  const spring = useSpring(motionValue, {
    stiffness: 90,
    damping: 18,
    mass: 0.7,
  });
  const rounded = useTransform(spring, (latest) => Math.round(latest));
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    const unsubscribe = rounded.on("change", (latest) => {
      setDisplay(latest);
    });

    return () => unsubscribe();
  }, [rounded]);

  useEffect(() => {
    if (!isInView) return;
    motionValue.set(0);
    const timeout = window.setTimeout(() => {
      motionValue.set(value);
    }, 60);

    return () => window.clearTimeout(timeout);
  }, [isInView, motionValue, value, duration]);

  return (
    <span ref={ref}>
      {display}
      {suffix}
    </span>
  );
}

function TiltCard({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  const shouldReduceMotion = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const rotateX = useSpring(useTransform(y, [-50, 50], [5, -5]), {
    stiffness: 140,
    damping: 20,
  });
  const rotateY = useSpring(useTransform(x, [-50, 50], [-5, 5]), {
    stiffness: 140,
    damping: 20,
  });

  if (shouldReduceMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      style={{rotateX, rotateY, transformStyle: "preserve-3d"}}
      onMouseMove={(event) => {
        const rect = event.currentTarget.getBoundingClientRect();
        const px = event.clientX - rect.left - rect.width / 2;
        const py = event.clientY - rect.top - rect.height / 2;
        x.set(px / 7);
        y.set(py / 7);
      }}
      onMouseLeave={() => {
        x.set(0);
        y.set(0);
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

function PremiumCard({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={[
        "relative overflow-hidden rounded-[34px] border border-black/5 bg-white/84 shadow-[0_24px_70px_rgba(0,0,0,0.05)] backdrop-blur-xl",
        className,
      ].join(" ")}
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(199,161,91,0.08),transparent_24%),linear-gradient(to_bottom,rgba(255,255,255,0.8),rgba(250,247,241,0.9))]" />
      {children}
    </div>
  );
}

export default function AboutPageClient({content: t}: Props) {
  const shouldReduceMotion = useReducedMotion();
  const [activeAdvantage, setActiveAdvantage] = useState(0);

  const quickStats = useMemo(
    () => [
      `${t.stats[0]?.value ?? 0}${t.stats[0]?.suffix ?? ""} · ${t.stats[0]?.label ?? ""}`,
      `${t.stats[1]?.value ?? 0}${t.stats[1]?.suffix ?? ""} · ${t.stats[1]?.label ?? ""}`,
      t.stats[2]?.label ?? "",
    ],
    [t.stats]
  );

  return (
    <main className="relative overflow-hidden bg-[#f7f4ef] text-neutral-900">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(201,169,97,0.18),transparent_28%),radial-gradient(circle_at_85%_14%,rgba(201,169,97,0.12),transparent_18%),radial-gradient(circle_at_50%_100%,rgba(0,0,0,0.05),transparent_30%),linear-gradient(to_bottom,#fbf8f2_0%,#ffffff_28%,#f5efe7_100%)]" />

      <motion.div
        animate={
          shouldReduceMotion
            ? undefined
            : {opacity: [0.45, 0.8, 0.45], scale: [1, 1.08, 1]}
        }
        transition={{duration: 8, repeat: Infinity, ease: "easeInOut"}}
        className="absolute left-1/2 top-0 h-[420px] w-[420px] -translate-x-1/2 rounded-full bg-[#c7a15b]/10 blur-3xl"
      />

      <motion.div
        animate={
          shouldReduceMotion
            ? undefined
            : {opacity: [0.25, 0.5, 0.25], x: [0, 20, 0], y: [0, 18, 0]}
        }
        transition={{duration: 10, repeat: Infinity, ease: "easeInOut"}}
        className="absolute left-[-120px] top-[240px] h-[280px] w-[280px] rounded-full bg-[#c7a15b]/8 blur-3xl"
      />

      <motion.div
        animate={shouldReduceMotion ? undefined : {opacity: [0.2, 0.4, 0.2], x: [0, -24, 0]}}
        transition={{duration: 12, repeat: Infinity, ease: "easeInOut"}}
        className="absolute right-[-80px] top-[620px] h-[320px] w-[320px] rounded-full bg-black/[0.04] blur-3xl"
      />

      <div className="animate-float-slow pointer-events-none absolute right-[8%] top-[140px] h-[300px] w-[300px] rounded-full bg-rose-200/35 blur-3xl" />
      <div className="animate-float-slower pointer-events-none absolute left-[10%] top-[900px] h-[300px] w-[300px] rounded-full bg-sky-200/30 blur-3xl" />

      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#c7a15b]/50 to-transparent" />

      <section className="relative mx-auto max-w-7xl px-6 pb-16 pt-24 md:px-8 md:pb-20 md:pt-32">
        <div className="grid gap-10 lg:grid-cols-[1.08fr_0.92fr] lg:items-end">
          <div className="max-w-3xl">
            <Reveal>
              <SectionEyebrow icon={BadgeCheck} label={t.eyebrow} />
            </Reveal>

            <h1 className="mt-6 max-w-5xl text-4xl font-semibold leading-[1.02] tracking-[-0.045em] text-neutral-950 md:text-6xl xl:text-[4.7rem]">
              <SplitTitle text={t.title} tail={2} />
            </h1>

            <Reveal delay={0.12}>
              <p className="mt-6 max-w-2xl text-base leading-8 text-neutral-600 md:text-lg">
                {t.description}
              </p>
            </Reveal>

            <Reveal delay={0.18}>
              <div className="mt-8 flex flex-wrap gap-3">
                {quickStats.map((item, index) => (
                  <div
                    key={item}
                    className="flex items-center gap-2 rounded-full border border-black/5 bg-white/78 px-4 py-2 text-sm text-neutral-600 shadow-[0_10px_30px_rgba(0,0,0,0.03)] backdrop-blur transition duration-300 hover:-translate-y-0.5"
                  >
                    <span className={`h-2 w-2 rounded-full bg-gradient-to-br ${accents[index % accents.length]}`} />
                    {item}
                  </div>
                ))}
              </div>
            </Reveal>
          </div>

          <Reveal delay={0.18}>
            <TiltCard className="relative hidden md:block">
              <div className="absolute inset-0 rounded-[38px] bg-gradient-to-br from-[#c7a15b]/18 via-transparent to-black/5 blur-2xl" />
              <div className="relative overflow-hidden rounded-[38px] border border-white/65 bg-white/82 p-6 shadow-[0_30px_90px_rgba(0,0,0,0.08)] backdrop-blur-xl md:p-7">
                <GoldLine className="absolute inset-x-0 top-0" />
                <div className="absolute right-6 top-6 inline-flex items-center gap-2 rounded-full border border-[#c7a15b]/15 bg-[#faf6ef] px-3 py-1.5 text-[11px] font-medium uppercase tracking-[0.18em] text-[#8b6a2d]">
                  <Stars className="h-3.5 w-3.5" />
                  France Courtier
                </div>

                <p className="text-sm font-medium uppercase tracking-[0.24em] text-[#8b6a2d]">
                  {t.highlightTitle}
                </p>
                <p className="mt-4 text-lg leading-8 text-neutral-700">
                  {t.highlightText}
                </p>

                <div className="mt-8">
                  <div className="mb-4 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-neutral-400">
                    <Sparkles className="h-4 w-4 text-[#8b6a2d]" />
                    {t.metricsLabel}
                  </div>

                  <div className="grid gap-4 sm:grid-cols-3">
                    {t.stats.map((stat, index) => (
                      <motion.div
                        key={stat.label}
                        {...fadeUp(0.1 + index * 0.08)}
                        className="group relative overflow-hidden rounded-[24px] border border-black/5 bg-[#faf7f2] px-4 py-5 transition-all duration-500 hover:-translate-y-1 hover:shadow-[0_18px_40px_rgba(0,0,0,0.06)]"
                      >
                        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#c7a15b]/50 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
                        <p className="text-gradient-animated inline-block text-2xl font-bold">
                          <Counter value={stat.value} suffix={stat.suffix} />
                        </p>
                        <p className="mt-1 text-sm leading-6 text-neutral-500">
                          {stat.label}
                        </p>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </div>
            </TiltCard>
          </Reveal>
        </div>
      </section>

      <section className="relative mx-auto max-w-7xl px-6 py-10 md:px-8 md:py-16">
        <div className="grid gap-8 lg:grid-cols-[1.02fr_0.98fr] lg:items-center">
          <Reveal>
            <PremiumCard className="p-8 transition-all duration-500 hover:-translate-y-1 hover:shadow-[0_28px_80px_rgba(0,0,0,0.07)] md:p-10">
              <motion.div
                animate={shouldReduceMotion ? undefined : {scale: [1, 1.15, 1]}}
                transition={{duration: 6, repeat: Infinity, ease: "easeInOut"}}
                className="absolute right-0 top-0 h-32 w-32 rounded-full bg-[#c7a15b]/10 blur-2xl"
              />
              <div className="relative">
                <SectionEyebrow icon={Handshake} label={t.introLabel} />
                <h2 className="mt-5 text-3xl font-semibold tracking-[-0.03em] text-neutral-950 md:text-4xl">
                  <SplitTitle text={t.introTitle} tail={2} />
                </h2>
                <div className="mt-6 max-w-2xl space-y-4 text-base leading-8 text-neutral-600 md:text-lg">
                  {t.introParagraphs.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </div>
              </div>
            </PremiumCard>
          </Reveal>

          <Reveal delay={0.08}>
            <div className="group relative overflow-hidden rounded-[34px] border border-[#c7a15b]/20 bg-[#111111] p-8 text-white shadow-[0_28px_90px_rgba(0,0,0,0.18)] transition-all duration-500 hover:-translate-y-1 hover:shadow-[0_36px_100px_rgba(0,0,0,0.22)] md:p-10">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(214,181,117,0.24),transparent_26%),radial-gradient(circle_at_bottom_left,rgba(255,255,255,0.07),transparent_22%)]" />
              <GoldLine className="absolute inset-x-0 top-0" delay={0.15} />

              <div className="relative">
                <p className="text-sm font-medium uppercase tracking-[0.24em] text-[#d6b575]">
                  France Courtier
                </p>
                <p className="mt-6 text-2xl font-medium leading-relaxed text-white/95 md:text-3xl">
                  {t.brandQuote}
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="relative mx-auto max-w-7xl px-6 py-14 md:px-8 md:py-20">
        <Reveal>
          <div className="max-w-3xl">
            <SectionEyebrow icon={BadgeCheck} label={t.advantagesLabel} />
            <h2 className="mt-5 text-3xl font-semibold tracking-[-0.03em] text-neutral-950 md:text-5xl">
              <SplitTitle text={t.advantagesTitle} tail={2} />
            </h2>
            <p className="mt-5 text-base leading-8 text-neutral-600 md:text-lg">
              {t.advantagesDescription}
            </p>
            <GoldLine className="mt-8 w-40" delay={0.1} />
          </div>
        </Reveal>

        <div className="mt-10">
          <div
            role="tablist"
            aria-label={t.advantagesTitle}
            className="grid grid-cols-3 gap-2 rounded-[28px] border border-black/5 bg-white/80 p-2 shadow-[0_12px_40px_rgba(0,0,0,0.04)] backdrop-blur md:gap-3 md:p-3"
          >
            {t.advantages.map((advantage, index) => {
              const Icon = advantageIcons[index] ?? BadgeCheck;
              const isActive = index === activeAdvantage;

              return (
                <button
                  key={advantage.title}
                  type="button"
                  role="tab"
                  id={`advantage-tab-${index}`}
                  aria-selected={isActive}
                  aria-controls={`advantage-panel-${index}`}
                  onClick={() => setActiveAdvantage(index)}
                  className={[
                    "relative flex flex-col items-center justify-center gap-2 rounded-[20px] px-2 py-3 text-center text-[11px] font-semibold leading-tight transition-colors duration-300 sm:text-sm md:flex-row md:gap-3 md:px-5 md:py-4 md:text-base",
                    isActive ? "text-white" : "text-neutral-600 hover:bg-[#faf7f2]",
                  ].join(" ")}
                >
                  {isActive ? (
                    <motion.span
                      layoutId="advantage-active"
                      transition={{type: "spring", stiffness: 380, damping: 32}}
                      className={`absolute inset-0 rounded-[20px] bg-gradient-to-br ${accents[index % accents.length]} shadow-lg`}
                    />
                  ) : null}
                  <Icon className="relative h-5 w-5 shrink-0" />
                  <span className="relative">{advantage.title}</span>
                </button>
              );
            })}
          </div>

          {t.advantages.map((advantage, index) => {
            if (index !== activeAdvantage) return null;
            const accent = accents[index % accents.length];

            return (
              <motion.div
                key={advantage.title}
                role="tabpanel"
                id={`advantage-panel-${index}`}
                aria-labelledby={`advantage-tab-${index}`}
                initial={shouldReduceMotion ? false : {opacity: 0, y: 16}}
                animate={{opacity: 1, y: 0}}
                transition={{duration: 0.4, ease: [0.22, 1, 0.36, 1]}}
                className="relative mt-6 overflow-hidden rounded-[34px] border border-black/5 bg-white p-6 shadow-[0_18px_50px_rgba(0,0,0,0.04)] md:p-10"
              >
                <div className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${accent}`} />
                <div className="relative grid gap-8 lg:grid-cols-[0.8fr_1.2fr]">
                  <div>
                    <h3 className="text-2xl font-semibold tracking-[-0.02em] text-neutral-950 md:text-3xl">
                      {advantage.title}
                    </h3>
                    <ul className="mt-6 space-y-3">
                      {advantage.points.map((point) => (
                        <li key={point} className="flex items-start gap-3 text-sm leading-6 text-neutral-700 md:text-base">
                          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#8b6a2d]" />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="space-y-4 text-base leading-8 text-neutral-600">
                    {advantage.paragraphs.map((paragraph) => (
                      <p key={paragraph}>{paragraph}</p>
                    ))}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </section>

      <section className="relative mx-auto max-w-7xl px-6 py-14 md:px-8 md:py-20">
        <Reveal>
          <div className="max-w-3xl">
            <SectionEyebrow icon={Building2} label={t.expertiseLabel} />
            <h2 className="mt-5 text-3xl font-semibold tracking-[-0.03em] text-neutral-950 md:text-5xl">
              <SplitTitle text={t.pillarsTitle} tail={2} />
            </h2>
            <p className="mt-5 text-base leading-8 text-neutral-600 md:text-lg">
              {t.pillarsDescription}
            </p>
            <GoldLine className="mt-8 w-40" delay={0.1} />
          </div>
        </Reveal>

        <div className="mt-10 grid gap-6 lg:grid-cols-3">
          {t.pillars.map((pillar, index) => {
            const Icon = pillarIcons[index] ?? ShieldCheck;

            return (
              <motion.article
                key={pillar.title}
                {...fadeUp(index * 0.08)}
                whileHover={shouldReduceMotion ? undefined : {y: -10}}
                className="group relative overflow-hidden rounded-[30px] border border-black/5 bg-white p-7 shadow-[0_18px_50px_rgba(0,0,0,0.04)] transition-all duration-500 hover:border-[#c7a15b]/20 hover:shadow-[0_26px_70px_rgba(0,0,0,0.08)]"
              >
                <div className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${accents[index % accents.length]}`} />
                <motion.div
                  initial={false}
                  whileHover={shouldReduceMotion ? undefined : {opacity: 1}}
                  className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(199,161,91,0.10),transparent_28%)] opacity-0 transition-opacity duration-500"
                />
                <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#c7a15b]/60 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />

                <div className="relative">
                  <motion.div
                    whileHover={shouldReduceMotion ? undefined : {scale: 1.08, rotate: 3}}
                    className={`inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${accents[index % accents.length]} text-white shadow-lg`}
                  >
                    <Icon className="h-5 w-5" />
                  </motion.div>

                  <h3 className="mt-6 text-xl font-semibold text-neutral-950">
                    {pillar.title}
                  </h3>

                  <p className="mt-4 text-sm leading-7 text-neutral-600 md:text-base">
                    {pillar.text}
                  </p>

                  <div className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-[#8b6a2d] opacity-0 transition-all duration-500 group-hover:translate-x-1 group-hover:opacity-100">
                    <span>France Courtier</span>
                    <ArrowRight className="h-4 w-4" />
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </section>

      <section className="relative mx-auto max-w-7xl px-6 py-14 md:px-8 md:py-20">
        <Reveal>
          <div className="relative overflow-hidden rounded-[38px] border border-black/5 bg-white p-8 shadow-[0_24px_70px_rgba(0,0,0,0.05)] md:p-10 lg:p-12">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(199,161,91,0.08),transparent_24%),linear-gradient(to_bottom,rgba(255,255,255,0.85),rgba(250,248,244,0.9))]" />

            <div className="relative">
              <div className="max-w-3xl">
                <SectionEyebrow icon={Sparkles} label={t.methodLabel} />
                <h2 className="mt-5 text-3xl font-semibold tracking-[-0.03em] text-neutral-950 md:text-5xl">
                  <SplitTitle text={t.processTitle} tail={1} />
                </h2>
                <p className="mt-5 text-base leading-8 text-neutral-600 md:text-lg">
                  {t.processDescription}
                </p>
                <GoldLine className="mt-8 w-40" delay={0.05} />
              </div>

              <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                {t.process.map((step, index) => {
                  const Icon = processIcons[index] ?? Sparkles;

                  return (
                    <motion.div
                      key={step.title}
                      {...fadeUp(0.08 + index * 0.08)}
                      whileHover={shouldReduceMotion ? undefined : {y: -6}}
                      className="group relative overflow-hidden rounded-[28px] border border-black/5 bg-[#faf8f4] p-6 transition-all duration-500 hover:bg-white hover:shadow-[0_18px_40px_rgba(0,0,0,0.06)]"
                    >
                      <div className="absolute right-0 top-0 h-24 w-24 rounded-full bg-[#c7a15b]/10 blur-2xl opacity-0 transition-opacity duration-500 group-hover:opacity-100" />

                      <div className="relative">
                        <div className="flex items-center gap-4">
                          <motion.div
                            whileHover={shouldReduceMotion ? undefined : {scale: 1.08}}
                            className={`inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br ${accents[index % accents.length]} text-white shadow-md`}
                          >
                            <Icon className="h-5 w-5" />
                          </motion.div>
                          <span className="text-sm font-medium tracking-[0.18em] text-neutral-400">
                            0{index + 1}
                          </span>
                        </div>

                        <h3 className="mt-5 text-xl font-semibold text-neutral-950">
                          {step.title}
                        </h3>

                        <p className="mt-3 text-sm leading-7 text-neutral-600 md:text-base">
                          {step.text}
                        </p>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      <section className="relative mx-auto max-w-7xl px-6 py-14 md:px-8 md:py-20">
        <div className="grid gap-8 lg:grid-cols-[0.92fr_1.08fr]">
          <Reveal>
            <div className="group relative overflow-hidden rounded-[34px] border border-[#c7a15b]/20 bg-[#161616] p-8 text-white shadow-[0_22px_70px_rgba(0,0,0,0.15)] transition-all duration-500 hover:-translate-y-1 hover:shadow-[0_30px_90px_rgba(0,0,0,0.22)] md:p-10">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(214,181,117,0.18),transparent_24%),radial-gradient(circle_at_bottom_left,rgba(255,255,255,0.06),transparent_26%)]" />

              <div className="relative">
                <SectionEyebrow icon={ShieldCheck} label={t.trustLabel} dark />
                <h2 className="mt-5 text-3xl font-semibold tracking-[-0.03em] md:text-4xl">
                  <SplitTitle text={t.valuesTitle} tail={2} />
                </h2>
                <GoldLine className="mt-8 w-40" delay={0.08} />

                <div className="mt-8 space-y-4">
                  {t.values.map((value, index) => (
                    <motion.div
                      key={value}
                      {...fadeUp(index * 0.07)}
                      className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-4 transition-all duration-500 hover:translate-x-1 hover:bg-white/10"
                    >
                      <BadgeCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#d6b575]" />
                      <p className="text-sm leading-7 text-white/85 md:text-base">
                        {value}
                      </p>
                    </motion.div>
                  ))}
                </div>
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.08}>
            <div className="group relative overflow-hidden rounded-[34px] border border-black/5 bg-gradient-to-br from-[#f7efe0] via-white to-[#f4eee6] p-8 shadow-[0_20px_60px_rgba(0,0,0,0.04)] transition-all duration-500 hover:-translate-y-1 hover:shadow-[0_28px_80px_rgba(0,0,0,0.08)] md:p-10">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(199,161,91,0.12),transparent_22%)] opacity-80" />
              <GoldLine className="absolute inset-x-0 top-0" delay={0.12} />

              <div className="relative">
                <SectionEyebrow icon={HeartHandshake} label={t.contactLabel} />

                <h2 className="mt-5 text-3xl font-semibold tracking-[-0.03em] text-neutral-950 md:text-4xl">
                  <SplitTitle text={t.ctaTitle} tail={2} />
                </h2>

                <p className="mt-5 max-w-2xl text-base leading-8 text-neutral-600 md:text-lg">
                  {t.ctaText}
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-3">
                <motion.a
                  whileHover={shouldReduceMotion ? undefined : {y: -2}}
                  whileTap={shouldReduceMotion ? undefined : {scale: 0.98}}
                  href="/contact"
                  className="btn-shine group/cta inline-flex items-center gap-3 rounded-full bg-gradient-to-r from-neutral-950 via-neutral-800 to-amber-800 px-6 py-3.5 text-sm font-semibold text-white shadow-[0_14px_30px_rgba(180,83,9,0.25)] transition-all duration-300 hover:shadow-[0_18px_36px_rgba(180,83,9,0.35)]"
                >
                  <span>{t.ctaButton}</span>
                  <motion.span
                    initial={false}
                    whileHover={shouldReduceMotion ? undefined : {x: 2}}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-white/10"
                  >
                    <ArrowRight className="h-4 w-4" />
                  </motion.span>
                </motion.a>
                <motion.a
                  whileHover={shouldReduceMotion ? undefined : {y: -2}}
                  href="/devis"
                  className="inline-flex items-center gap-2 rounded-full border border-black/10 bg-white/80 px-6 py-3.5 text-sm font-medium text-neutral-900 shadow-sm backdrop-blur transition hover:border-black/20"
                >
                  Demander mon étude gratuite
                  <ArrowRight className="h-4 w-4" />
                </motion.a>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </main>
  );
}