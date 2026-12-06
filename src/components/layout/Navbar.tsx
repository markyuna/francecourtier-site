// src/components/layout/Navbar.tsx
"use client";

import Image from "next/image";
import Link from "next/link";
import {usePathname} from "next/navigation";
import {useEffect, useMemo, useRef, useState} from "react";
import {AnimatePresence, motion} from "framer-motion";
import {ChevronDown, Menu, Phone, X} from "lucide-react";

import Container from "@/components/layout/Container";

const mainLinks = [
  {href: "/", label: "Accueil"},
  {href: "/a-propos", label: "À propos"},
  {href: "/simulateur", label: "Simulateur"},
  {href: "/devis", label: "Devis"},
  {href: "/contact", label: "Contact"},
];

const serviceLinks = [
  {href: "/pret-immobilier", label: "Prêt immobilier"},
  {href: "/rachat-credit", label: "Rachat de crédit"},
  {href: "/assurance-emprunteur", label: "Assurance emprunteur"},
];

function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

export default function Navbar() {
  const pathname = usePathname();

  const [open, setOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const [scrollVisible, setScrollVisible] = useState(true);

  const lastScrollYRef = useRef(0);

  const isServicesActive = useMemo(
    () => serviceLinks.some((link) => pathname === link.href),
    [pathname],
  );

  const isVisible = open || scrollVisible;

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = open ? "hidden" : "";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  useEffect(() => {
    if (open) {
      return;
    }

    lastScrollYRef.current = window.scrollY;

    function handleScroll() {
      const currentScrollY = window.scrollY;
      const lastScrollY = lastScrollYRef.current;

      if (currentScrollY <= 24) {
        setScrollVisible((prev) => (prev ? prev : true));
        lastScrollYRef.current = currentScrollY;
        return;
      }

      const scrollDifference = Math.abs(currentScrollY - lastScrollY);

      if (scrollDifference < 6) {
        return;
      }

      const nextVisible = !(currentScrollY > lastScrollY && currentScrollY > 120);

      setScrollVisible((prev) => (prev === nextVisible ? prev : nextVisible));
      lastScrollYRef.current = currentScrollY;
    }

    window.addEventListener("scroll", handleScroll, {passive: true});

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, [open]);

  function closeMenu() {
    setOpen(false);
    setServicesOpen(false);
  }

  return (
    <motion.header
      initial={false}
      animate={{y: isVisible ? 0 : "-110%"}}
      transition={{duration: 0.28, ease: "easeOut"}}
      className="sticky top-0 z-50 border-b border-black/5 bg-white/78 backdrop-blur-2xl"
    >
      <Container className="flex h-20 items-center justify-between gap-4 lg:h-24">
        <Link
          href="/"
          onClick={closeMenu}
          className="group relative flex shrink-0 items-center gap-3"
          aria-label="France Courtier - Retour à l’accueil"
        >
          <div className="relative h-11 w-[164px] sm:h-12 sm:w-[180px] lg:h-14 lg:w-[210px]">
            <Image
              src="/images/logos/logo.png"
              alt="France Courtier"
              fill
              priority
              sizes="(max-width: 640px) 164px, (max-width: 1024px) 180px, 210px"
              className="object-contain object-left transition duration-300 group-hover:scale-[1.01]"
            />
          </div>
        </Link>

        <nav className="hidden xl:flex xl:items-center xl:gap-7">
          {mainLinks.slice(0, 2).map((link) => {
            const isActive = pathname === link.href;

            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={closeMenu}
                className="relative py-2 text-sm font-medium tracking-[0.01em] text-neutral-700 transition-colors duration-200 hover:text-neutral-950"
              >
                <span className="relative z-10">{link.label}</span>

                {isActive ? (
                  <>
                    <motion.span
                      layoutId="nav-active-pill"
                      className="absolute inset-x-[-10px] inset-y-0 rounded-full bg-neutral-950/[0.045]"
                      transition={{type: "spring", stiffness: 420, damping: 32}}
                    />
                    <motion.span
                      layoutId="nav-active-line"
                      className="absolute inset-x-1 -bottom-[7px] h-[2px] rounded-full bg-neutral-950"
                      transition={{type: "spring", stiffness: 420, damping: 32}}
                    />
                  </>
                ) : null}
              </Link>
            );
          })}

          <div
            className="group relative"
            onMouseEnter={() => setServicesOpen(true)}
            onMouseLeave={() => setServicesOpen(false)}
            onFocus={() => setServicesOpen(true)}
            onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
                setServicesOpen(false);
              }
            }}
          >
            <button
              type="button"
              className="relative inline-flex items-center gap-2 py-2 text-sm font-medium tracking-[0.01em] text-neutral-700 transition-colors duration-200 hover:text-neutral-950"
              aria-expanded={servicesOpen}
              aria-haspopup="menu"
            >
              <span className="relative z-10">Services</span>
              <ChevronDown
                size={16}
                className={cn(
                  "relative z-10 transition-transform duration-200",
                  servicesOpen && "rotate-180",
                )}
              />

              {isServicesActive ? (
                <>
                  <motion.span
                    layoutId="nav-active-pill"
                    className="absolute inset-x-[-10px] inset-y-0 rounded-full bg-neutral-950/[0.045]"
                    transition={{type: "spring", stiffness: 420, damping: 32}}
                  />
                  <motion.span
                    layoutId="nav-active-line"
                    className="absolute inset-x-1 -bottom-[7px] h-[2px] rounded-full bg-neutral-950"
                    transition={{type: "spring", stiffness: 420, damping: 32}}
                  />
                </>
              ) : null}
            </button>

            <AnimatePresence>
              {servicesOpen ? (
                <motion.div
                  initial={{opacity: 0, y: 10}}
                  animate={{opacity: 1, y: 0}}
                  exit={{opacity: 0, y: 10}}
                  transition={{duration: 0.18, ease: "easeOut"}}
                  className="absolute left-1/2 top-full z-50 mt-4 w-[280px] -translate-x-1/2"
                >
                  <div className="overflow-hidden rounded-[1.5rem] border border-black/5 bg-white/95 p-3 shadow-[0_24px_60px_rgba(17,17,17,0.12)] backdrop-blur-2xl">
                    <div className="mb-2 px-3 pt-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-neutral-400">
                      Nos services
                    </div>

                    <div className="flex flex-col gap-1">
                      {serviceLinks.map((link) => {
                        const isActive = pathname === link.href;

                        return (
                          <Link
                            key={link.href}
                            href={link.href}
                            onClick={closeMenu}
                            className={cn(
                              "flex items-center justify-between rounded-2xl px-4 py-3 text-sm font-medium transition",
                              isActive
                                ? "bg-neutral-950 text-white"
                                : "text-neutral-800 hover:bg-neutral-50",
                            )}
                          >
                            <span>{link.label}</span>
                            <span
                              className={cn(
                                "text-xs",
                                isActive ? "text-white/70" : "text-neutral-400",
                              )}
                            >
                              →
                            </span>
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>

          {mainLinks.slice(2).map((link) => {
            const isActive = pathname === link.href;

            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={closeMenu}
                className="relative py-2 text-sm font-medium tracking-[0.01em] text-neutral-700 transition-colors duration-200 hover:text-neutral-950"
              >
                <span className="relative z-10">{link.label}</span>

                {isActive ? (
                  <>
                    <motion.span
                      layoutId="nav-active-pill"
                      className="absolute inset-x-[-10px] inset-y-0 rounded-full bg-neutral-950/[0.045]"
                      transition={{type: "spring", stiffness: 420, damping: 32}}
                    />
                    <motion.span
                      layoutId="nav-active-line"
                      className="absolute inset-x-1 -bottom-[7px] h-[2px] rounded-full bg-neutral-950"
                      transition={{type: "spring", stiffness: 420, damping: 32}}
                    />
                  </>
                ) : null}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-3 xl:flex">
          <a
            href="tel:+33628906130"
            className="inline-flex items-center gap-2 rounded-full border border-black/8 bg-white/80 px-4 py-2.5 text-sm font-medium text-neutral-700 transition hover:border-black/15 hover:text-neutral-950"
          >
            <Phone size={15} />
            06 28 90 61 30
          </a>

          <Link
            href="/devis"
            onClick={closeMenu}
            className="inline-flex items-center justify-center rounded-full bg-neutral-950 px-5 py-2.5 text-sm font-medium text-white shadow-[0_14px_30px_rgba(17,17,17,0.12)] transition hover:-translate-y-0.5 hover:bg-neutral-800"
          >
            Étude gratuite
          </Link>
        </div>

        <button
          type="button"
          aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
          aria-expanded={open}
          onClick={() => setOpen((prev) => !prev)}
          className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-black/10 bg-white text-neutral-900 shadow-sm transition hover:border-black/20 xl:hidden"
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </Container>

      <AnimatePresence>
        {open ? (
          <>
            <motion.button
              type="button"
              aria-label="Fermer le menu"
              initial={{opacity: 0}}
              animate={{opacity: 1}}
              exit={{opacity: 0}}
              onClick={closeMenu}
              className="fixed inset-0 z-40 bg-black/20 xl:hidden"
            />

            <motion.div
              initial={{opacity: 0, y: -14}}
              animate={{opacity: 1, y: 0}}
              exit={{opacity: 0, y: -14}}
              transition={{duration: 0.22, ease: "easeOut"}}
              className="absolute inset-x-0 top-full z-50 border-t border-black/5 bg-white/95 shadow-[0_24px_60px_rgba(17,17,17,0.12)] backdrop-blur-2xl xl:hidden"
            >
              <Container className="py-6">
                <div className="rounded-[1.75rem] border border-black/5 bg-white p-4 shadow-sm">
                  <nav className="flex flex-col gap-1">
                    {mainLinks.slice(0, 2).map((link, index) => {
                      const isActive = pathname === link.href;

                      return (
                        <Link
                          key={link.href}
                          href={link.href}
                          onClick={closeMenu}
                          className={cn(
                            "flex items-center justify-between rounded-2xl px-4 py-3.5 text-base font-medium transition",
                            isActive
                              ? "bg-neutral-950 text-white"
                              : "text-neutral-800 hover:bg-neutral-50",
                          )}
                        >
                          <span>{link.label}</span>
                          <span
                            className={cn(
                              "text-sm",
                              isActive ? "text-white/70" : "text-neutral-400",
                            )}
                          >
                            0{index + 1}
                          </span>
                        </Link>
                      );
                    })}

                    <div className="mt-2 rounded-[1.5rem] border border-black/5 bg-neutral-50/70 p-2">
                      <div className="px-3 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-neutral-400">
                        Services
                      </div>

                      <div className="flex flex-col gap-1">
                        {serviceLinks.map((link, index) => {
                          const isActive = pathname === link.href;

                          return (
                            <Link
                              key={link.href}
                              href={link.href}
                              onClick={closeMenu}
                              className={cn(
                                "flex items-center justify-between rounded-2xl px-4 py-3.5 text-base font-medium transition",
                                isActive
                                  ? "bg-neutral-950 text-white"
                                  : "text-neutral-800 hover:bg-white",
                              )}
                            >
                              <span>{link.label}</span>
                              <span
                                className={cn(
                                  "text-sm",
                                  isActive ? "text-white/70" : "text-neutral-400",
                                )}
                              >
                                0{index + 3}
                              </span>
                            </Link>
                          );
                        })}
                      </div>
                    </div>

                    {mainLinks.slice(2).map((link, index) => {
                      const isActive = pathname === link.href;

                      return (
                        <Link
                          key={link.href}
                          href={link.href}
                          onClick={closeMenu}
                          className={cn(
                            "mt-1 flex items-center justify-between rounded-2xl px-4 py-3.5 text-base font-medium transition",
                            isActive
                              ? "bg-neutral-950 text-white"
                              : "text-neutral-800 hover:bg-neutral-50",
                          )}
                        >
                          <span>{link.label}</span>
                          <span
                            className={cn(
                              "text-sm",
                              isActive ? "text-white/70" : "text-neutral-400",
                            )}
                          >
                            0{index + 6}
                          </span>
                        </Link>
                      );
                    })}
                  </nav>

                  <div className="mt-4 grid gap-3 border-t border-black/5 pt-4 sm:grid-cols-2">
                    <a
                      href="tel:+33628906130"
                      className="inline-flex items-center justify-center gap-2 rounded-full border border-black/10 px-4 py-3 text-sm font-medium text-neutral-800"
                    >
                      <Phone size={16} />
                      06 28 90 61 30
                    </a>

                    <Link
                      href="/devis"
                      onClick={closeMenu}
                      className="inline-flex items-center justify-center rounded-full bg-neutral-950 px-4 py-3 text-sm font-medium text-white"
                    >
                      Demander une étude
                    </Link>
                  </div>
                </div>
              </Container>
            </motion.div>
          </>
        ) : null}
      </AnimatePresence>
    </motion.header>
  );
}