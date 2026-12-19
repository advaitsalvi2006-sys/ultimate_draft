import Link from "next/link";

import { ArrowGlyph, SparkGlyph } from "@/components/ui/glyphs";
import { Eyebrow } from "@/components/ui/primitives";
import { getCatalogReadySummary } from "@/lib/catalog/stats";
import { UNIVERSES, universeDraftHref } from "@/lib/universes";

export function MultiverseSection() {
  const readySummary = getCatalogReadySummary();

  return (
    <section id="multiverse" className="relative py-24 sm:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="relative overflow-hidden rounded-[2rem] border border-white/12 bg-linear-to-br from-violet-900/45 via-void-raised to-cyan-900/35 px-7 py-14 sm:px-12 sm:py-18 lg:px-16">
          <div className="pointer-events-none absolute inset-0 grid-lines opacity-60" />
          <div className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 animate-aurora rounded-full bg-violet-500/30 blur-[110px]" />
          <div className="pointer-events-none absolute -bottom-28 -right-16 h-96 w-96 animate-aurora rounded-full bg-cyan-400/25 blur-[120px] [animation-delay:-9s]" />
          <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-cyan-300/50 to-transparent" />

          <div className="relative grid items-center gap-12 lg:grid-cols-[1.1fr_0.9fr]">
            <div>
              <Eyebrow>No borders</Eyebrow>

              <h2 className="mt-6 font-display text-[clamp(2.6rem,7vw,5rem)] font-extrabold uppercase leading-[0.9]">
                <span className="block text-white">The</span>
                <span className="gradient-text block">Multiverse</span>
              </h2>

              <p className="mt-6 max-w-xl text-balance-tight text-lg leading-relaxed text-white/60">
                Why pick one world? Pull from all {UNIVERSES.length} at once and
                assemble the most unreasonable team the draft board has ever
                seen. Every fighter is scored on the same eight stats and role
                weights, so universe choice never changes the math.
              </p>

              <div className="mt-9 flex flex-col gap-4 sm:flex-row sm:items-center">
                <Link
                  href={universeDraftHref("multiverse")}
                  className="group relative inline-flex min-h-14 items-center justify-center gap-2.5 overflow-hidden rounded-full bg-linear-to-r from-violet-500 via-indigo-500 to-cyan-400 px-9 text-sm font-bold tracking-[0.1em] text-white uppercase shadow-[0_18px_50px_-16px_rgba(139,92,246,0.95)] transition-all duration-300 hover:-translate-y-0.5"
                >
                  <span className="pointer-events-none absolute inset-0 -translate-x-full bg-linear-to-r from-transparent via-white/28 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
                  <span className="relative z-10">Enter the multiverse</span>
                  <ArrowGlyph className="relative z-10 h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                </Link>
                <span className="text-xs text-white/35">{readySummary}</span>
              </div>
            </div>

            <div className="relative">
              <div className="relative mx-auto aspect-square w-full max-w-[22rem]">
                <div className="absolute inset-0 animate-[spin_44s_linear_infinite] rounded-full border border-dashed border-white/12" />
                <div className="absolute inset-[12%] animate-[spin_32s_linear_infinite_reverse] rounded-full border border-white/8" />
                <div className="absolute inset-[24%] rounded-full bg-linear-to-br from-violet-500/25 to-cyan-400/25 blur-[2px]" />

                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="flex h-24 w-24 items-center justify-center rounded-3xl border border-white/15 bg-void/80 text-cyan-200 shadow-[0_0_60px_rgba(139,92,246,0.55)] backdrop-blur-xl">
                    <SparkGlyph className="h-11 w-11" />
                  </span>
                </div>

                {UNIVERSES.map((universe, index) => {
                  const angle = (index / UNIVERSES.length) * Math.PI * 2 - Math.PI / 2;
                  const radius = 42;
                  const x = 50 + Math.cos(angle) * radius;
                  const y = 50 + Math.sin(angle) * radius;

                  return (
                    <span
                      key={universe.id}
                      className="absolute flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-2xl border font-display text-xs font-extrabold tracking-[0.1em] text-white shadow-[0_0_28px_rgba(0,0,0,0.7)] backdrop-blur-md"
                      style={{
                        left: `${x}%`,
                        top: `${y}%`,
                        borderColor: `${universe.accent}66`,
                        background: `linear-gradient(140deg, ${universe.accent}44, rgba(9,11,22,0.9))`,
                      }}
                    >
                      {universe.short}
                    </span>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
