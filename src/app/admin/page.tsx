"use client";

import Link from "next/link";
import {motion} from "framer-motion";
import {FileText, ArrowRight, Sparkles, BarChart3} from "lucide-react";

export default function AdminPage() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-[#0b0b0b] text-white">
      {/* Background glow */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-1/2 top-[-200px] h-[500px] w-[500px] -translate-x-1/2 rounded-full bg-orange-500/20 blur-[120px]" />
        <div className="absolute bottom-[-200px] right-[-100px] h-[400px] w-[400px] rounded-full bg-orange-400/10 blur-[120px]" />
      </div>

      <div className="relative mx-auto max-w-6xl px-6 py-16">
        {/* Header */}
        <motion.div
          initial={{opacity: 0, y: 20}}
          animate={{opacity: 1, y: 0}}
          transition={{duration: 0.6}}
          className="mb-12"
        >
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-1 text-sm text-white/70 backdrop-blur">
            <Sparkles className="h-4 w-4 text-orange-400" />
            Espace administrateur
          </div>

          <h1 className="text-4xl font-semibold tracking-tight md:text-5xl">
            Dashboard
          </h1>

          <p className="mt-4 max-w-xl text-white/60">
            Gérez vos demandes, suivez vos clients et pilotez votre activité
            depuis une interface simple et élégante.
          </p>
        </motion.div>

        {/* Cards */}
        <div className="grid gap-6 md:max-w-3xl md:grid-cols-2">
          {/* Devis Card */}
          <motion.div
            whileHover={{y: -4}}
            transition={{type: "spring", stiffness: 200, damping: 20}}
          >
            <Link
              href="/admin/devis"
              className="group relative block h-full overflow-hidden rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl transition-all duration-300 hover:border-orange-400/40 hover:bg-white/10"
            >
              {/* Glow hover */}
              <div className="pointer-events-none absolute inset-0 opacity-0 transition group-hover:opacity-100">
                <div className="absolute inset-0 bg-gradient-to-br from-orange-500/10 via-transparent to-transparent" />
              </div>

              <div className="relative z-10 flex items-start justify-between">
                <div>
                  <div className="mb-3 inline-flex items-center justify-center rounded-xl bg-orange-500/10 p-3 text-orange-400">
                    <FileText className="h-5 w-5" />
                  </div>

                  <h2 className="text-xl font-semibold">
                    Demandes de devis
                  </h2>

                  <p className="mt-2 text-sm text-white/60">
                    Consultez, analysez et gérez toutes les demandes clients.
                  </p>
                </div>

                <ArrowRight className="h-5 w-5 text-white/40 transition group-hover:translate-x-1 group-hover:text-orange-400" />
              </div>
            </Link>
          </motion.div>

          {/* Analytics Card */}
          <motion.div
            whileHover={{y: -4}}
            transition={{type: "spring", stiffness: 200, damping: 20}}
          >
            <Link
              href="/admin/analytics"
              className="group relative block h-full overflow-hidden rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl transition-all duration-300 hover:border-orange-400/40 hover:bg-white/10"
            >
              <div className="pointer-events-none absolute inset-0 opacity-0 transition group-hover:opacity-100">
                <div className="absolute inset-0 bg-gradient-to-br from-orange-500/10 via-transparent to-transparent" />
              </div>

              <div className="relative z-10 flex items-start justify-between">
                <div>
                  <div className="mb-3 inline-flex items-center justify-center rounded-xl bg-orange-500/10 p-3 text-orange-400">
                    <BarChart3 className="h-5 w-5" />
                  </div>

                  <h2 className="text-xl font-semibold">
                    Analyse du trafic
                  </h2>

                  <p className="mt-2 text-sm text-white/60">
                    Visiteurs, sources, conversions et performance du site en temps réel.
                  </p>
                </div>

                <ArrowRight className="h-5 w-5 text-white/40 transition group-hover:translate-x-1 group-hover:text-orange-400" />
              </div>
            </Link>
          </motion.div>
        </div>
      </div>
    </main>
  );
}