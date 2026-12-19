import Link from "next/link";

import {
  ArrowGlyph,
  BoltGlyph,
  CpuGlyph,
  CrosshairGlyph,
  LayersGlyph,
  SparkGlyph,
  TrophyGlyph,
} from "@/components/ui/glyphs";
import { SectionHeading } from "@/components/ui/primitives";

const FEATURES = [
  {
    title: "Character drafting",
    body: "Draw from a live filtered pool, reveal every stat and place each fighter into an open roster slot.",
    status: "Live",
    accent: "#8b5cf6",
    Glyph: LayersGlyph,
    href: "/draft",
  },
  {
    title: "Stats and ratings",
    body: "Compare eight battle statistics and a clear overall rating before you commit a pick to a role.",
    status: "Live",
    accent: "#22d3ee",
    Glyph: SparkGlyph,
    href: "/draft",
  },
  {
    title: "Role assignments",
    body: "Assign Captains, Tanks, Speedsters and more. Each role has its own stat weights for the final calculation.",
    status: "Live",
    accent: "#f5a524",
    Glyph: CrosshairGlyph,
    href: "/draft",
  },
  {
    title: "Battle scoring",
    body: "The existing battle engine scores every fighter by role, sums both rosters and preserves equal-score draws.",
    status: "Live",
    accent: "#38bdf8",
    Glyph: BoltGlyph,
    href: "/arena",
  },
  {
    title: "Winner declaration",
    body: "The results screen names the winner, shows every head-to-head score and saves the completed match locally.",
    status: "Live",
    accent: "#f472b6",
    Glyph: TrophyGlyph,
    href: "/arena",
  },
  {
    title: "CPU difficulty levels",
    body: "Easy, Medium and Hard CPU settings use distinct drafting logic, from mostly random picks to board-aware roster building.",
    status: "Live",
    accent: "#fbbf24",
    Glyph: CpuGlyph,
    href: "/draft?mode=cpu",
  },
];

export function FeatureShowcase() {
  return (
    <section id="features" className="relative py-24 sm:py-28">
      <div className="pointer-events-none absolute inset-0 -z-10 bg-linear-to-b from-transparent via-cyan-950/15 to-transparent" />

      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <SectionHeading
          eyebrow="Inside the experience"
          title={
            <>
              Every decision is
              <br />
              <span className="gradient-text">visible and tactical</span>
            </>
          }
          description="The platform focuses on the working draft and battle loop. These are the real systems already running inside the arena and results screens."
        />

        <div className="mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feature) => {
            const Glyph = feature.Glyph;

            return (
              <article
                key={feature.title}
                className="group relative flex min-h-72 flex-col overflow-hidden rounded-3xl border border-white/10 bg-linear-to-br from-white/[0.055] to-white/[0.015] p-7 transition-all duration-500 hover:-translate-y-1.5 hover:border-white/20"
              >
                <span
                  className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full opacity-0 blur-[70px] transition-opacity duration-500 group-hover:opacity-100"
                  style={{ background: feature.accent }}
                />

                <div className="relative flex items-start justify-between gap-4">
                  <span
                    className="flex h-12 w-12 items-center justify-center rounded-2xl border"
                    style={{
                      background: `${feature.accent}20`,
                      borderColor: `${feature.accent}44`,
                      color: feature.accent,
                    }}
                  >
                    <Glyph className="h-6 w-6" />
                  </span>
                  <span className="rounded-full border border-emerald-300/25 bg-emerald-300/[0.07] px-2.5 py-1 text-[0.56rem] font-bold uppercase tracking-[0.16em] text-emerald-200">
                    {feature.status}
                  </span>
                </div>

                <h3 className="relative mt-6 font-display text-2xl font-extrabold uppercase tracking-[0.035em] text-white">
                  {feature.title}
                </h3>
                <p className="relative mt-3 text-sm leading-relaxed text-white/50">
                  {feature.body}
                </p>

                <Link
                  href={feature.href}
                  className="relative mt-auto inline-flex items-center gap-2 pt-6 text-xs font-bold uppercase tracking-[0.14em] text-white/60 transition-colors hover:text-cyan-200"
                >
                  Explore the feature
                  <ArrowGlyph className="h-3.5 w-3.5" />
                </Link>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
