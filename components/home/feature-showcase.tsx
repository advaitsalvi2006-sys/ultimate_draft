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
    accent: "#9a7bff",
    Glyph: LayersGlyph,
    href: "/draft",
  },
  {
    title: "Stats and ratings",
    body: "Compare eight battle statistics and a clear overall rating before you commit a pick to a role.",
    status: "Live",
    accent: "#33dfee",
    Glyph: SparkGlyph,
    href: "/draft",
  },
  {
    title: "Role assignments",
    body: "Assign Captains, Tanks, Speedsters and more. Each role has its own stat weights for the final calculation.",
    status: "Live",
    accent: "#ffa62b",
    Glyph: CrosshairGlyph,
    href: "/draft",
  },
  {
    title: "Battle scoring",
    body: "The existing battle engine scores every fighter by role, sums both rosters and preserves equal-score draws.",
    status: "Live",
    accent: "#5e9cff",
    Glyph: BoltGlyph,
    href: "/arena",
  },
  {
    title: "Winner declaration",
    body: "The results screen names the winner, shows every head-to-head score and saves the completed match locally.",
    status: "Live",
    accent: "#f67bbd",
    Glyph: TrophyGlyph,
    href: "/arena",
  },
  {
    title: "CPU difficulty levels",
    body: "Easy, Medium and Hard CPU settings use distinct drafting logic, from mostly random picks to board-aware roster building.",
    status: "Live",
    accent: "#f5b83d",
    Glyph: CpuGlyph,
    href: "/draft?mode=cpu",
  },
];

function FeatureVisual({ index, bright }: { index: number; bright: boolean }) {
  if (index === 0) {
    const steps = ["Draw", "Reveal", "Assign", "Lock"];

    return (
      <div className="relative mt-6 md:mt-0" aria-hidden="true">
        <div className="rounded-[1.35rem] border border-ink-on-bright/10 bg-white/70 p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_18px_40px_-28px_rgba(18,23,51,0.35)]">
          <div className="flex items-start justify-between gap-2">
            {steps.map((step, stepIndex) => (
              <div key={step} className="flex flex-1 items-start gap-2">
                <div className="flex flex-1 flex-col items-center gap-2">
                  <span
                    className="flex h-9 w-9 items-center justify-center rounded-xl font-display text-xs font-extrabold text-white shadow-sm"
                    style={{
                      background:
                        stepIndex === 0
                          ? "linear-gradient(135deg,#7c4dff,#3d7dff)"
                          : stepIndex === 1
                            ? "linear-gradient(135deg,#3d7dff,#1bd8e8)"
                            : stepIndex === 2
                              ? "linear-gradient(135deg,#ff8a2a,#ffc247)"
                              : "linear-gradient(135deg,#2dd4bf,#0f8f86)",
                    }}
                  >
                    {stepIndex + 1}
                  </span>
                  <span className="text-[0.56rem] font-bold tracking-[0.12em] text-ink-on-bright/60 uppercase">
                    {step}
                  </span>
                </div>
                {stepIndex < steps.length - 1 && (
                  <span className="mt-4 h-px flex-1 bg-ink-on-bright/15" />
                )}
              </div>
            ))}
          </div>
          <div className="mt-4 flex items-center gap-2 rounded-xl border border-ink-on-bright/10 bg-white px-3 py-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-violet text-white">
              <SparkGlyph className="h-3.5 w-3.5" />
            </span>
            <span className="text-[0.62rem] font-bold tracking-[0.14em] text-ink-on-bright/65 uppercase">
              Pick · reveal · build the roster
            </span>
          </div>
        </div>
      </div>
    );
  }

  if (index === 1) {
    return (
      <div className="relative mt-6 space-y-2.5" aria-hidden="true">
        {[88, 72, 94, 63, 81].map((width, barIndex) => (
          <div key={barIndex} className="flex items-center gap-3">
            <span className="h-1.5 w-1.5 rounded-full bg-brand-cyan shadow-[0_0_8px_rgba(27,216,232,0.8)]" />
            <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10">
              <span
                className="block h-full rounded-full bg-linear-to-r from-brand-cyan to-brand-blue"
                style={{ width: `${width}%` }}
              />
            </span>
          </div>
        ))}
      </div>
    );
  }

  if (index === 2) {
    return (
      <div className="relative mt-6 flex flex-wrap gap-2" aria-hidden="true">
        {["Captain", "Tank", "Speedster", "Support"].map((role, roleIndex) => (
          <span
            key={role}
            className={`rounded-lg border px-2.5 py-1.5 text-[0.64rem] font-bold tracking-[0.08em] uppercase ${
              roleIndex === 0
                ? "border-brand-amber/45 bg-brand-amber/15 text-brand-amber-soft"
                : "border-white/14 bg-white/[0.06] text-ink-muted"
            }`}
          >
            {role}
          </span>
        ))}
      </div>
    );
  }

  if (index === 3) {
    return (
      <div className="relative mt-6" aria-hidden="true">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-full border border-brand-violet/50 bg-brand-violet/20 font-display text-[0.62rem] font-extrabold text-brand-violet-soft">
            YOU
          </span>
          <div className="flex-1 space-y-2">
            <span className="block h-2 w-[86%] rounded-full bg-linear-to-r from-brand-violet to-brand-cyan" />
            <span className="block h-2 w-[78%] rounded-full bg-linear-to-r from-brand-cyan to-brand-gold" />
          </div>
          <span className="rounded-full border border-white/15 bg-white/10 px-2.5 py-1 font-display text-[0.6rem] font-extrabold tracking-[0.14em] text-white uppercase">
            VS
          </span>
          <div className="flex-1 space-y-2">
            <span className="block h-2 w-[68%] rounded-full bg-linear-to-r from-brand-amber to-brand-pink" />
            <span className="block h-2 w-[74%] rounded-full bg-linear-to-r from-brand-blue to-brand-violet" />
          </div>
          <span className="flex h-9 w-9 items-center justify-center rounded-full border border-brand-gold/45 bg-brand-gold/15 font-display text-[0.58rem] font-extrabold text-brand-gold">
            CPU
          </span>
        </div>
      </div>
    );
  }

  if (index === 4) {
    return (
      <div className="relative mt-6 flex items-center gap-3" aria-hidden="true">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-brand-pink/40 bg-brand-pink/15 text-brand-pink">
          <TrophyGlyph className="h-6 w-6" />
        </span>
        <div className="flex gap-1">
          {[0, 1, 2].map((star) => (
            <span
              key={star}
              className="h-2 w-2 rounded-full bg-brand-pink shadow-[0_0_10px_rgba(244,114,182,0.8)]"
            />
          ))}
        </div>
        <span className="h-px flex-1 bg-linear-to-r from-brand-pink/45 to-transparent" />
      </div>
    );
  }

  const levels = [
    { name: "Easy", bars: 1 },
    { name: "Medium", bars: 2 },
    { name: "Hard", bars: 3 },
  ];

  return (
    <div className="relative mt-6 md:mt-0" aria-hidden="true">
      <div
        className={`rounded-[1.35rem] border p-4 ${
          bright
            ? "border-ink-on-bright/10 bg-white/65 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]"
            : "border-white/12 bg-white/[0.06]"
        }`}
      >
        <div className="grid gap-2 sm:grid-cols-3">
          {levels.map((level, levelIndex) => (
            <div
              key={level.name}
              className={`flex items-center justify-between gap-3 rounded-xl border px-3 py-2.5 ${
                bright
                  ? "border-ink-on-bright/10 bg-white"
                  : "border-white/10 bg-white/[0.05]"
              }`}
            >
              <span
                className={`text-[0.64rem] font-bold tracking-[0.12em] uppercase ${
                  bright ? "text-ink-on-bright/70" : "text-ink-muted"
                }`}
              >
                {level.name}
              </span>
              <span className="flex items-end gap-1">
                {[0, 1, 2].map((bar) => (
                  <span
                    key={bar}
                    className="w-1.5 rounded-sm"
                    style={{
                      height: `${8 + bar * 4}px`,
                      background:
                        bar < level.bars
                          ? levelIndex === 0
                            ? "#12b886"
                            : levelIndex === 1
                              ? "#f59e0b"
                              : "#f05d8c"
                          : bright
                            ? "rgba(18,23,51,0.12)"
                            : "rgba(255,255,255,0.14)",
                    }}
                  />
                ))}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function FeatureShowcase() {
  return (
    <section id="features" className="relative overflow-hidden py-16 sm:py-20 lg:py-24">
      <div
        className="pointer-events-none absolute inset-0 -z-20"
        style={{
          backgroundImage:
            "radial-gradient(ellipse 55% 55% at 86% 12%, rgba(61,125,255,0.24), transparent 64%), radial-gradient(ellipse 50% 50% at 10% 74%, rgba(124,77,255,0.22), transparent 64%), linear-gradient(180deg, #0a1438 0%, #101d4a 48%, #0b153a 100%)",
        }}
      />
      <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-px bg-linear-to-r from-transparent via-brand-violet/50 to-transparent" />
      <div className="pointer-events-none absolute -right-24 top-1/3 -z-10 h-72 w-72 rounded-full bg-brand-cyan/20 blur-[110px]" />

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

        <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-6">
          {FEATURES.map((feature, index) => {
            const Glyph = feature.Glyph;
            const wide = index === 0 || index === 5;
            const bright = wide;
            const span =
              index === 0
                ? "md:col-span-2 lg:col-span-4"
                : index === 5
                  ? "md:col-span-2 lg:col-span-6"
                  : "lg:col-span-2";

            return (
              <article
                key={feature.title}
                className={`group relative overflow-hidden rounded-[1.85rem] p-7 transition-all duration-500 sm:p-8 ${span} ${
                  wide ? "md:grid md:grid-cols-[1.08fr_0.92fr] md:items-center md:gap-8" : "flex flex-col"
                } ${
                  bright
                    ? "surface-bright hover:-translate-y-1.5 hover:shadow-[0_32px_75px_-32px_rgba(4,10,35,0.8),0_0_42px_-22px_rgba(61,125,255,0.45)]"
                    : "border border-white/14 backdrop-blur-md hover:-translate-y-1.5 hover:border-white/35 hover:shadow-card-hover"
                }`}
                style={
                  bright
                    ? index === 5
                      ? {
                          backgroundImage:
                            "linear-gradient(145deg, #fffdf7 0%, #fff4df 56%, #ffe5b3 100%)",
                        }
                      : undefined
                    : {
                        backgroundImage: `linear-gradient(145deg, ${feature.accent}26 0%, rgba(10,21,58,0.88) 48%, ${feature.accent}12 100%)`,
                      }
                }
              >
                {!bright && (
                  <span
                    className="pointer-events-none absolute -right-14 -top-14 h-44 w-44 rounded-full opacity-20 blur-[58px] transition-opacity duration-500 group-hover:opacity-40"
                    style={{ background: feature.accent }}
                  />
                )}
                {bright && index === 0 && (
                  <>
                    <span className="pointer-events-none absolute -right-16 -top-16 h-52 w-52 rounded-full bg-brand-violet/20 blur-[65px]" />
                    <span className="pointer-events-none absolute -bottom-20 left-1/3 h-44 w-44 rounded-full bg-brand-cyan/20 blur-[65px]" />
                  </>
                )}
                {bright && index === 5 && (
                  <span className="pointer-events-none absolute -right-14 top-1/2 h-52 w-52 -translate-y-1/2 rounded-full bg-brand-amber/40 blur-[60px]" />
                )}

                <div className="relative flex flex-1 flex-col">
                  <div className="flex items-start justify-between gap-4">
                    <span
                      className="flex h-12 w-12 items-center justify-center rounded-2xl border"
                      style={
                        bright
                          ? {
                              background: feature.accent,
                              borderColor: "rgba(255,255,255,0.7)",
                              color: "#101733",
                              boxShadow: `0 16px 34px -18px ${feature.accent}`,
                            }
                          : {
                              background: `${feature.accent}26`,
                              borderColor: `${feature.accent}66`,
                              color: "#ffffff",
                            }
                      }
                    >
                      <Glyph className="h-6 w-6" />
                    </span>

                    {bright ? (
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-600/20 bg-emerald-500/12 px-2.5 py-1 text-[0.62rem] font-bold tracking-[0.16em] text-emerald-800 uppercase">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.7)]" />
                        {feature.status}
                      </span>
                    ) : (
                      <span className="rounded-full border border-emerald-300/40 bg-emerald-400/15 px-2.5 py-1 text-[0.62rem] font-bold tracking-[0.16em] text-emerald-100 uppercase shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]">
                        {feature.status}
                      </span>
                    )}
                  </div>

                  <h3
                    className={`mt-6 font-display font-extrabold uppercase tracking-[0.035em] ${
                      wide ? "text-2xl sm:text-3xl" : "text-2xl"
                    } ${bright ? "text-ink-on-bright" : "text-ink"}`}
                  >
                    {feature.title}
                  </h3>
                  <p
                    className={`mt-3 text-sm leading-relaxed ${
                      bright ? "text-ink-on-bright/70" : "text-ink-muted"
                    }`}
                  >
                    {feature.body}
                  </p>

                  {!wide && <FeatureVisual index={index} bright={bright} />}

                  <Link
                    href={feature.href}
                    className={`group/link inline-flex min-h-11 items-center gap-2 text-xs font-bold tracking-[0.14em] uppercase transition-colors ${
                      bright
                        ? "text-[#4b29c9] hover:text-ink-on-bright"
                        : "text-brand-cyan-soft hover:text-white"
                    } ${wide ? "mt-6" : "mt-auto pt-6"}`}
                  >
                    Explore the feature
                    <ArrowGlyph className="h-3.5 w-3.5 transition-transform duration-300 group-hover/link:translate-x-1" />
                  </Link>
                </div>

                {wide && <FeatureVisual index={index} bright={bright} />}
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
