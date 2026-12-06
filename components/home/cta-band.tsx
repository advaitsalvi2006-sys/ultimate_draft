import Link from "next/link";

import { ArrowGlyph } from "@/components/ui/glyphs";

export function CtaBand() {
  return (
    <section id="ready" className="relative py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="relative overflow-hidden rounded-[2rem] border border-white/12 bg-linear-to-br from-violet-900/40 via-void-raised to-cyan-900/30 px-7 py-14 text-center sm:px-12 sm:py-18">
          <div className="pointer-events-none absolute inset-0 starfield opacity-60" />
          <div className="pointer-events-none absolute -left-20 top-0 h-64 w-64 animate-aurora rounded-full bg-violet-500/25 blur-[100px]" />
          <div className="pointer-events-none absolute -right-20 bottom-0 h-64 w-64 animate-aurora rounded-full bg-cyan-400/25 blur-[100px] [animation-delay:-5s]" />

          <div className="relative mx-auto max-w-2xl">
            <h2 className="font-display text-[clamp(2.2rem,6vw,4rem)] font-extrabold uppercase leading-[0.94]">
              <span className="block text-white">Your next draft</span>
              <span className="gradient-text block">starts now</span>
            </h2>

            <p className="mx-auto mt-6 max-w-xl text-balance-tight text-lg leading-relaxed text-white/55">
              Pick a universe, build a role-ready roster and put the finished
              team through the battle engine.
            </p>

            <div className="mt-10 flex flex-col items-stretch justify-center gap-4 sm:flex-row sm:items-center">
              <Link
                href="/draft"
                className="group relative inline-flex min-h-14 items-center justify-center gap-2.5 overflow-hidden rounded-full bg-linear-to-r from-violet-500 via-indigo-500 to-cyan-400 px-9 text-sm font-bold tracking-[0.1em] text-white uppercase shadow-[0_18px_50px_-16px_rgba(139,92,246,0.95)] transition-all duration-300 hover:-translate-y-0.5"
              >
                <span className="pointer-events-none absolute inset-0 -translate-x-full bg-linear-to-r from-transparent via-white/28 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
                <span className="relative z-10">Start Drafting</span>
                <ArrowGlyph className="relative z-10 h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>

              <Link
                href="/draft?mode=cpu"
                className="inline-flex min-h-14 items-center justify-center gap-2.5 rounded-full border border-amber-300/25 bg-amber-300/[0.07] px-9 text-sm font-bold tracking-[0.1em] text-amber-100 uppercase transition-all duration-300 hover:-translate-y-0.5 hover:border-amber-300/50 hover:bg-amber-300/[0.11]"
              >
                Challenge the CPU
                <ArrowGlyph className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
