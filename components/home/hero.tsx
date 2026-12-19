import Link from "next/link";

import { DraftBoardVisual } from "@/components/home/draft-board-visual";
import { ArrowGlyph } from "@/components/ui/glyphs";
import { Eyebrow } from "@/components/ui/primitives";
import { getCatalogStats } from "@/lib/catalog/stats";
import { CPU_DIFFICULTIES } from "@/lib/draft-config";
import { SELECTABLE_UNIVERSES } from "@/lib/universes";

export function Hero() {
  const catalogStats = getCatalogStats();

  return (
    <section id="top" className="relative overflow-hidden pt-32 pb-20 sm:pt-40 sm:pb-28">
      <div className="pointer-events-none absolute inset-0 -z-20 bg-void" />
      <div className="pointer-events-none absolute inset-0 -z-10 grid-lines [mask-image:radial-gradient(ellipse_at_top,black_10%,transparent_70%)]" />
      <div className="pointer-events-none absolute inset-0 -z-10 starfield opacity-70" />

      <div className="pointer-events-none absolute -left-40 top-10 -z-10 h-[34rem] w-[34rem] animate-aurora rounded-full bg-violet-600/25 blur-[130px]" />
      <div className="pointer-events-none absolute -right-32 top-40 -z-10 h-[30rem] w-[30rem] animate-aurora rounded-full bg-cyan-500/20 blur-[130px] [animation-delay:-7s]" />
      <div className="pointer-events-none absolute bottom-0 left-1/3 -z-10 h-72 w-72 rounded-full bg-amber-500/10 blur-[120px]" />

      <div className="mx-auto grid min-w-0 max-w-7xl items-center gap-14 px-5 sm:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10 lg:px-10">
        <div className="min-w-0 animate-reveal text-center lg:text-left">
          <Eyebrow className="mx-auto lg:mx-0">Competitive Draft</Eyebrow>

          <h1 className="mt-7 font-display text-[clamp(3rem,9vw,6.4rem)] font-extrabold uppercase leading-[0.86] tracking-[0.005em]">
            <span className="block text-white">Build Your Team.</span>
            <span className="gradient-text block">Prove Your Power.</span>
          </h1>

          <p className="mx-auto mt-7 max-w-xl text-balance-tight text-lg leading-relaxed text-white/55 sm:text-xl lg:mx-0">
            Draft legendary fighters, assign every role with intent and battle
            your roster against a friend or a sharp CPU opponent.
          </p>

          <div className="mt-10 flex flex-col items-stretch gap-4 sm:flex-row sm:items-center sm:justify-center lg:justify-start">
            <Link
              href="/draft"
              className="group relative inline-flex min-h-14 items-center justify-center gap-2.5 overflow-hidden rounded-full bg-linear-to-r from-violet-500 via-indigo-500 to-cyan-400 px-9 text-sm font-bold tracking-[0.1em] text-white uppercase shadow-[0_18px_50px_-16px_rgba(139,92,246,0.95)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_24px_64px_-14px_rgba(34,211,238,0.75)]"
            >
              <span className="pointer-events-none absolute inset-0 -translate-x-full bg-linear-to-r from-transparent via-white/28 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
              <span className="relative z-10">Start Drafting</span>
              <ArrowGlyph className="relative z-10 h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>

            <a
              href="#how-it-works"
              className="inline-flex min-h-14 items-center justify-center gap-2.5 rounded-full border border-white/14 bg-white/[0.045] px-9 text-sm font-bold tracking-[0.1em] text-white uppercase backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5 hover:border-cyan-300/40 hover:bg-white/[0.09] hover:text-white"
            >
              How It Works
            </a>
          </div>

          <dl className="mx-auto mt-14 grid max-w-xl grid-cols-3 gap-4 border-t border-white/8 pt-8 lg:mx-0">
            {[
              {
                value: SELECTABLE_UNIVERSES.length,
                label: "Draft pools",
              },
              {
                value: catalogStats.canonicalCount,
                label: "Canonical fighters",
              },
              {
                value: CPU_DIFFICULTIES.length,
                label: "CPU levels",
              },
            ].map((stat) => (
              <div key={stat.label}>
                <dt className="font-display text-2xl font-extrabold tracking-wide text-white sm:text-3xl">
                  {stat.value}
                </dt>
                <dd className="mt-1 text-[0.68rem] font-semibold tracking-[0.18em] text-white/35 uppercase">
                  {stat.label}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="min-w-0 animate-reveal [animation-delay:140ms]">
          <DraftBoardVisual />
        </div>
      </div>
    </section>
  );
}
