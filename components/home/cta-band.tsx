import Link from "next/link";

import { ArrowGlyph } from "@/components/ui/glyphs";

export function CtaBand() {
  return (
    <section id="ready" className="relative overflow-hidden py-12 sm:py-16 lg:py-20">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div
          className="relative overflow-hidden rounded-[2.25rem] border border-white/20 px-7 py-12 text-center text-white shadow-[0_40px_110px_-48px_rgba(6,15,58,0.95)] sm:px-12 sm:py-16"
          style={{
            backgroundImage:
              "radial-gradient(circle at 10% 12%, rgba(255,209,102,0.4), transparent 32%), radial-gradient(circle at 90% 18%, rgba(27,216,232,0.35), transparent 36%), linear-gradient(125deg, #4c25d8 0%, #2744d2 42%, #0c78ad 76%, #0e8b80 100%)",
          }}
        >
          <div className="pointer-events-none absolute inset-0 grid-lines opacity-30" />
          <div className="pointer-events-none absolute inset-0 starfield opacity-55" />
          <div className="pointer-events-none absolute -left-20 top-0 h-64 w-64 animate-aurora rounded-full bg-brand-pink/25 blur-[95px]" />
          <div className="pointer-events-none absolute -right-20 bottom-0 h-64 w-64 animate-aurora rounded-full bg-brand-cyan/35 blur-[95px] [animation-delay:-5s]" />
          <div className="pointer-events-none absolute -bottom-24 left-1/2 h-56 w-56 -translate-x-1/2 rounded-full bg-brand-orange/30 blur-[90px]" />
          <div className="pointer-events-none absolute -right-12 -top-16 h-56 w-56 rounded-full border border-white/15" />
          <div className="pointer-events-none absolute -right-2 -top-6 h-36 w-36 rounded-full border border-white/15" />
          <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-white/70 to-transparent" />

          <div className="relative mx-auto max-w-2xl">
            <h2 className="font-display text-[clamp(2.2rem,6vw,4.2rem)] font-extrabold uppercase leading-[0.94] drop-shadow-[0_12px_34px_rgba(8,14,54,0.35)]">
              <span className="block text-white">Your next draft</span>
              <span className="block text-[#ffe08a]">starts now</span>
            </h2>

            <p className="mx-auto mt-6 max-w-xl text-balance-tight text-lg leading-relaxed text-white/85">
              Pick a universe, build a role-ready roster and put the finished
              team through the battle engine.
            </p>

            <div className="mt-9 flex flex-col items-stretch justify-center gap-4 sm:flex-row sm:items-center">
              <Link
                href="/draft"
                className="button-secondary group inline-flex min-h-14 items-center justify-center gap-2.5 rounded-full px-9 text-sm font-bold tracking-[0.1em] uppercase transition-all duration-300 hover:-translate-y-0.5 hover:brightness-[1.03]"
              >
                Start Drafting
                <ArrowGlyph className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>

              <Link
                href="/draft?mode=cpu"
                className="button-warm inline-flex min-h-14 items-center justify-center gap-2.5 rounded-full px-9 text-sm font-bold tracking-[0.1em] uppercase transition-all duration-300 hover:-translate-y-0.5 hover:brightness-110"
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
