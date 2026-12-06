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

const HOME_GAME_MODES = [
  {
    id: "local",
    name: "Local 1v1",
    description:
      "Two players share one screen, draft alternating turns and settle the roster head to head.",
    accent: "#22d3ee",
    status: "available" as const,
    href: "/draft?mode=local",
    Glyph: UsersGlyph,
  },
  {
    id: "cpu",
    name: "Play Against CPU",
    description:
      "Face Ultimate CPU at Easy, Medium or Hard and watch three distinct strategies take their turns.",
    accent: "#f5a524",
    status: "available" as const,
    href: "/draft?mode=cpu",
    Glyph: CpuGlyph,
  },
  {
    id: "online",
    name: "Online Multiplayer",
    description:
      "Real-time drafting with accounts, presence and synchronized turns is planned for a future release.",
    accent: "#a855f7",
    status: "coming-soon" as const,
    href: null,
    Glyph: GlobeGlyph,
  },
  {
    id: "tournament",
    name: "Tournament",
    description:
      "Seeded brackets, tiebreakers and multi-round competition are planned for a future release.",
    accent: "#e879f9",
    status: "coming-soon" as const,
    href: null,
    Glyph: TrophyGlyph,
  },
  {
    id: "random",
    name: "Random Draft",
    description:
      "A fully automated draft format that assigns both rosters from the machine is coming soon.",
    accent: "#38bdf8",
    status: "coming-soon" as const,
    href: null,
    Glyph: BoltGlyph,
  },
  {
    id: "auction",
    name: "Auction Draft",
    description:
      "Shared budgets, rising bids and roster risk are planned once the competitive foundation is stable.",
    accent: "#fb923c",
    status: "coming-soon" as const,
    href: null,
    Glyph: ClapperGlyph,
  },
];

export function ModesGrid() {
  return (
    <section id="modes" className="relative py-24 sm:py-28">
      <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-px bg-linear-to-r from-transparent via-white/12 to-transparent" />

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

        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {HOME_GAME_MODES.map((mode) => {
            const Glyph = mode.Glyph;
            const available = mode.status === "available";

            return (
              <article
                key={mode.id}
                className={`group relative overflow-hidden rounded-3xl border p-7 transition-all duration-400 ${
                  available
                    ? "border-white/10 bg-white/[0.03] hover:-translate-y-1 hover:border-white/20 hover:bg-white/[0.055]"
                    : "border-white/8 bg-white/[0.015]"
                }`}
              >
                <span
                  className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full opacity-0 blur-[55px] transition-opacity duration-500 group-hover:opacity-100"
                  style={{ background: mode.accent }}
                />

                <div className="relative flex items-start justify-between gap-4">
                  <span
                    className="flex h-12 w-12 items-center justify-center rounded-2xl border"
                    style={{
                      background: `${mode.accent}20`,
                      borderColor: `${mode.accent}44`,
                      color: mode.accent,
                    }}
                  >
                    <Glyph className="h-6 w-6" />
                  </span>
                  {available ? (
                    <Pill tone="live">Playable</Pill>
                  ) : (
                    <Pill tone="amber">Coming soon</Pill>
                  )}
                </div>

                <h3 className="relative mt-6 font-display text-xl font-extrabold uppercase tracking-[0.04em] text-white">
                  {mode.name}
                </h3>
                <p className="relative mt-3 min-h-18 text-sm leading-relaxed text-white/45">
                  {mode.description}
                </p>

                {available && mode.href ? (
                  <Link
                    href={mode.href}
                    className="relative mt-6 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-white/75 transition-colors hover:text-cyan-200"
                  >
                    Open setup
                    <ArrowGlyph className="h-3.5 w-3.5" />
                  </Link>
                ) : (
                  <span className="relative mt-6 inline-flex cursor-not-allowed items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-white/25">
                    Not playable yet
                  </span>
                )}
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
