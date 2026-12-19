import Link from "next/link";

import {
  ArrowGlyph,
  BoltGlyph,
  ClapperGlyph,
  CpuGlyph,
  GlobeGlyph,
  TrophyGlyph,
  UsersGlyph,
} from "@/components/ui/glyphs";
import { Pill, SectionHeading } from "@/components/ui/primitives";
import { HOME_GAME_MODES } from "@/lib/home-modes";

const MODE_GLYPHS = {
  users: UsersGlyph,
  cpu: CpuGlyph,
  globe: GlobeGlyph,
  trophy: TrophyGlyph,
  bolt: BoltGlyph,
  clapper: ClapperGlyph,
} as const;

export function ModesGrid() {
  return (
    <section id="modes" className="relative overflow-hidden py-16 sm:py-20 lg:py-24">
      <div
        className="pointer-events-none absolute inset-0 -z-20"
        style={{
          backgroundImage:
            "radial-gradient(ellipse 60% 60% at 12% 18%, rgba(124,77,255,0.32), transparent 64%), radial-gradient(ellipse 55% 55% at 88% 26%, rgba(27,216,232,0.24), transparent 64%), radial-gradient(ellipse 50% 45% at 52% 100%, rgba(255,138,42,0.18), transparent 64%), linear-gradient(180deg, #101a48 0%, #172566 48%, #0d163e 100%)",
        }}
      />
      <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-px bg-linear-to-r from-transparent via-brand-cyan/50 to-transparent" />
      <div className="pointer-events-none absolute -left-20 top-1/3 -z-10 h-64 w-64 rounded-full bg-brand-violet/25 blur-[100px]" />

      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <SectionHeading
          eyebrow="Choose your arena"
          title={
            <>
              Draft local.
              <br />
              <span className="gradient-text">Challenge the machine.</span>
            </>
          }
          description="Two game modes are live now. Every other format is clearly marked as coming soon and cannot be started by accident."
        />

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {HOME_GAME_MODES.map((mode) => {
            const Glyph = MODE_GLYPHS[mode.glyph];
            const available = mode.status === "available";

            return (
              <article
                key={mode.id}
                className={`group relative flex flex-col overflow-hidden rounded-[1.85rem] p-7 transition-all duration-500 ${
                  available
                    ? "surface-bright hover:-translate-y-1.5 hover:shadow-[0_32px_75px_-30px_rgba(5,12,44,0.95),0_0_44px_-20px_rgba(27,216,232,0.55)]"
                    : "border border-white/12 bg-[#0b1438]/65 shadow-[0_22px_55px_-36px_rgba(2,7,24,0.95)] backdrop-blur-md hover:border-white/20"
                }`}
              >
                <span
                  className={`pointer-events-none absolute -right-14 -top-14 h-44 w-44 rounded-full blur-[58px] transition-opacity duration-500 ${
                    available ? "opacity-35" : "opacity-20 group-hover:opacity-35"
                  }`}
                  style={{ background: mode.accent }}
                />

                {available && (
                  <span
                    className="absolute inset-x-0 top-0 h-1"
                    style={{
                      background: `linear-gradient(90deg, ${mode.accent}, transparent)`,
                    }}
                  />
                )}

                <div className="relative flex items-start justify-between gap-4">
                  <span
                    className={`flex h-12 w-12 items-center justify-center rounded-2xl border ${
                      available ? "border-white/70" : "border-white/15 bg-white/10 text-white/75"
                    }`}
                    style={
                      available
                        ? {
                            background: mode.accent,
                            color: "#0b1230",
                            boxShadow: `0 16px 34px -18px ${mode.accent}`,
                          }
                        : undefined
                    }
                  >
                    <Glyph className="h-6 w-6" />
                  </span>
                  {available ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-600/20 bg-emerald-500/12 px-2.5 py-1 text-[0.62rem] font-bold tracking-[0.16em] text-emerald-800 uppercase">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.7)]" />
                      Playable
                    </span>
                  ) : (
                    <Pill tone="amber">Coming soon</Pill>
                  )}
                </div>

                <h3
                  className={`relative mt-6 font-display text-xl font-extrabold uppercase tracking-[0.04em] ${
                    available ? "text-ink-on-bright" : "text-ink"
                  }`}
                >
                  {mode.name}
                </h3>
                <p
                  className={`relative mt-3 min-h-18 text-sm leading-relaxed ${
                    available ? "text-ink-on-bright/70" : "text-ink-muted/80"
                  }`}
                >
                  {mode.description}
                </p>

                <div className="relative mt-auto pt-6">
                  {available && mode.href ? (
                    <Link
                      href={mode.href}
                      className="group/link inline-flex min-h-11 items-center gap-2 rounded-full bg-ink-on-bright px-5 text-xs font-bold tracking-[0.14em] text-white uppercase transition-all duration-300 hover:bg-[#253273]"
                    >
                      Open setup
                      <ArrowGlyph className="h-3.5 w-3.5 transition-transform duration-300 group-hover/link:translate-x-1" />
                    </Link>
                  ) : (
                    <span className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 text-xs font-bold tracking-[0.14em] text-ink-faint uppercase">
                      <span className="h-1.5 w-1.5 rounded-full bg-ink-faint/60" />
                      Not playable yet
                    </span>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
