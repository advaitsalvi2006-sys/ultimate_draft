import Link from "next/link";

import { ArrowGlyph, LayersGlyph } from "@/components/ui/glyphs";
import { Eyebrow } from "@/components/ui/primitives";
import { getCatalogReadySummary } from "@/lib/catalog/stats";
import { UNIVERSES, universeDraftHref } from "@/lib/universes";

export function MultiverseSection() {
  const readySummary = getCatalogReadySummary();

  return (
    <section id="multiverse" className="relative overflow-hidden py-12 sm:py-16 lg:py-20">
      <div className="pointer-events-none absolute inset-x-0 top-1/2 -z-10 h-80 -translate-y-1/2 bg-brand-cyan/10 blur-[120px]" />

      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div
          className="relative overflow-hidden rounded-[2.25rem] border border-white/20 px-7 py-12 text-white shadow-[0_40px_110px_-48px_rgba(6,15,58,0.95)] sm:px-12 sm:py-16 lg:px-16"
          style={{
            backgroundImage:
              "radial-gradient(circle at 12% 16%, rgba(255,138,42,0.38), transparent 34%), radial-gradient(circle at 88% 18%, rgba(27,216,232,0.38), transparent 38%), linear-gradient(125deg, #4c24d8 0%, #2748d8 44%, #0d77a8 76%, #0b8780 100%)",
          }}
        >
          <div className="pointer-events-none absolute inset-0 grid-lines opacity-35" />
          <div className="pointer-events-none absolute inset-0 starfield opacity-45" />
          <div className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 animate-aurora rounded-full bg-brand-pink/25 blur-[100px]" />
          <div className="pointer-events-none absolute -bottom-28 -right-16 h-96 w-96 animate-aurora rounded-full bg-brand-cyan/35 blur-[110px] [animation-delay:-9s]" />
          <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-white/70 to-transparent" />
          <div className="pointer-events-none absolute -right-20 top-1/2 h-72 w-72 -translate-y-1/2 rounded-full border border-white/10" />

          <div className="relative grid items-center gap-10 lg:grid-cols-[1.08fr_0.92fr] lg:gap-12">
            <div>
              <Eyebrow>No borders</Eyebrow>

              <h2 className="mt-6 font-display text-[clamp(2.6rem,7vw,5rem)] font-extrabold uppercase leading-[0.9]">
                <span className="block text-white">The</span>
                <span className="block text-[#ffe08a] drop-shadow-[0_12px_36px_rgba(15,20,70,0.35)]">
                  Multiverse
                </span>
              </h2>

              <p className="mt-6 max-w-xl text-balance-tight text-lg leading-relaxed text-white/85">
                Why pick one world? Pull from all {UNIVERSES.length} at once and
                assemble the most unreasonable team the draft board has ever
                seen. Every fighter is scored on the same eight stats and role
                weights, so universe choice never changes the math.
              </p>

              <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-center">
                <Link
                  href={universeDraftHref("multiverse")}
                  className="button-warm group inline-flex min-h-14 items-center justify-center gap-2.5 rounded-full px-8 text-sm font-bold tracking-[0.1em] whitespace-nowrap uppercase transition-all duration-300 hover:-translate-y-0.5 hover:brightness-110"
                >
                  Enter the multiverse
                  <ArrowGlyph className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                </Link>
                <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/12 px-4 py-2.5 text-xs font-semibold text-white/90 backdrop-blur-sm">
                  <span className="h-1.5 w-1.5 rounded-full bg-white shadow-[0_0_10px_rgba(255,255,255,0.9)]" />
                  {readySummary}
                </span>
              </div>
            </div>

            <div className="relative">
              <div className="relative mx-auto aspect-square w-full max-w-[22rem]">
                <div className="absolute inset-[4%] animate-[spin_44s_linear_infinite] rounded-full border border-dashed border-white/35" />
                <div className="absolute inset-[15%] animate-[spin_32s_linear_infinite_reverse] rounded-full border border-white/25" />
                <div className="absolute inset-[24%] rounded-full bg-[radial-gradient(circle_at_35%_30%,rgba(255,255,255,0.38),rgba(124,77,255,0.25)_46%,rgba(27,216,232,0.12)_72%)] blur-[1px]" />
                <div className="absolute inset-[24%] rounded-full border border-white/25 shadow-[0_0_70px_-10px_rgba(114,236,246,0.55)]" />

                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="flex h-28 w-28 items-center justify-center rounded-full border border-white/35 bg-white/15 text-white shadow-[0_24px_60px_-20px_rgba(4,10,42,0.85),inset_0_1px_0_rgba(255,255,255,0.35)] backdrop-blur-xl">
                    <LayersGlyph className="h-12 w-12" />
                  </span>
                </div>

                {UNIVERSES.map((universe, index) => {
                  const angle = (index / UNIVERSES.length) * Math.PI * 2 - Math.PI / 2;
                  const radius = 43;
                  const x = 50 + Math.cos(angle) * radius;
                  const y = 50 + Math.sin(angle) * radius;

                  return (
                    <span
                      key={universe.id}
                      className="absolute flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-2xl border font-display text-[0.68rem] font-extrabold tracking-[0.1em] text-white backdrop-blur-md sm:h-14 sm:w-14 sm:text-xs"
                      style={{
                        left: `${x}%`,
                        top: `${y}%`,
                        borderColor: `${universe.accent}d9`,
                        backgroundImage: `linear-gradient(140deg, ${universe.accent}cc, rgba(10,20,52,0.92))`,
                        boxShadow: `0 0 28px ${universe.accent}66, inset 0 1px 0 rgba(255,255,255,0.25)`,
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
