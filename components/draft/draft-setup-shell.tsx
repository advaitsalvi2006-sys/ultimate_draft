"use client";

import Link from "next/link";
import { useState } from "react";

import { useDraftSetup } from "@/components/draft/draft-setup-context";
import { ModeSelector } from "@/components/draft/mode-selector";
import { SetupReview } from "@/components/draft/setup-review";
import { SetupRules } from "@/components/draft/setup-rules";
import { UniverseSelector } from "@/components/draft/universe-selector";
import { ArrowGlyph, CheckGlyph } from "@/components/ui/glyphs";
import { Eyebrow } from "@/components/ui/primitives";
import { DRAFT_MODE_MAP } from "@/lib/draft-modes";
import { UNIVERSE_MAP } from "@/lib/universes";

type StepId = "universe" | "mode" | "rules" | "review";

const STEPS: { id: StepId; label: string; caption: string }[] = [
  { id: "universe", label: "Universe", caption: "Choose the pool" },
  { id: "mode", label: "Mode", caption: "Choose the format" },
  { id: "rules", label: "Rules", caption: "Name the players" },
  { id: "review", label: "Review", caption: "Lock the board" },
];

export function DraftSetupShell() {
  const { setup, validate } = useDraftSetup();
  const [step, setStep] = useState<StepId>("universe");
  const [showErrors, setShowErrors] = useState(false);

  const universe = UNIVERSE_MAP[setup.universe];
  const mode = DRAFT_MODE_MAP[setup.mode];
  const stepIndex = STEPS.findIndex((entry) => entry.id === step);

  function goTo(next: StepId) {
    if (next === "review") {
      const result = validate();
      setShowErrors(true);
      if (Object.keys(result).length > 0) {
        setStep("rules");
        return;
      }
    }

    setShowErrors(false);
    setStep(next);
  }

  return (
    <div className="relative overflow-hidden pb-24 pt-28 sm:pt-32">
      <div className="pointer-events-none absolute inset-0 -z-10 grid-lines [mask-image:radial-gradient(ellipse_at_top,black_10%,transparent_70%)]" />
      <div className="pointer-events-none absolute inset-0 -z-10 starfield opacity-50" />
      <div
        className="pointer-events-none absolute -left-40 top-10 -z-10 h-[30rem] w-[30rem] animate-aurora rounded-full blur-[130px]"
        style={{ background: `${universe.accent}33` }}
      />
      <div className="pointer-events-none absolute -right-32 top-40 -z-10 h-[26rem] w-[26rem] animate-aurora rounded-full bg-cyan-500/15 blur-[130px] [animation-delay:-7s]" />

      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-semibold text-white/45 transition-colors hover:text-white"
          >
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/12 transition-colors hover:border-white/30">
              <ArrowGlyph className="h-4 w-4 rotate-180" />
            </span>
            Back to home
          </Link>

          <div className="flex items-center gap-2.5">
            <span
              className="inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-[0.62rem] font-bold uppercase tracking-[0.18em]"
              style={{
                borderColor: `${universe.accent}66`,
                background: `${universe.accent}1f`,
                color: universe.accent2,
              }}
            >
              <span
                className="h-2 w-2 rounded-full"
                style={{ background: universe.accent }}
              />
              {universe.name}
            </span>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.04] px-3.5 py-1.5 text-[0.62rem] font-bold uppercase tracking-[0.18em] text-white/60">
              {mode.name}
            </span>
          </div>
        </div>

        <div className="mt-10 max-w-3xl">
          <Eyebrow>Draft setup</Eyebrow>
          <h1 className="mt-6 font-display text-[clamp(2.6rem,7vw,4.6rem)] font-extrabold uppercase leading-[0.9]">
            <span className="block text-white">Set the board</span>
            <span className="gradient-text block">before the first pick</span>
          </h1>
          <p className="mt-6 text-balance-tight text-base leading-relaxed text-white/55 sm:text-lg">
            Pick a universe, choose how the draft runs, then lock the rules.
            Every choice here carries straight into the Draft Arena.
          </p>
        </div>

        <nav aria-label="Setup steps" className="mt-12">
          <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((entry, index) => {
              const active = entry.id === step;
              const done = index < stepIndex;

              return (
                <li key={entry.id}>
                  <button
                    type="button"
                    onClick={() => goTo(entry.id)}
                    aria-current={active ? "step" : undefined}
                    className={`flex w-full items-center gap-3 rounded-2xl border px-4 py-3.5 text-left transition-all duration-300 ${
                      active
                        ? "border-white/25 bg-white/[0.075]"
                        : "border-white/10 bg-white/[0.025] hover:border-white/20 hover:bg-white/[0.05]"
                    }`}
                  >
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border font-display text-xs font-extrabold tracking-[0.06em] transition-colors ${
                        active
                          ? "border-transparent text-white"
                          : done
                            ? "border-cyan-300/40 bg-cyan-300/10 text-cyan-200"
                            : "border-white/12 bg-white/[0.04] text-white/35"
                      }`}
                      style={
                        active
                          ? {
                              background: `${universe.accent}33`,
                              borderColor: `${universe.accent}88`,
                            }
                          : undefined
                      }
                    >
                      {done ? <CheckGlyph className="h-4 w-4" /> : `0${index + 1}`}
                    </span>

                    <span className="min-w-0">
                      <span className="block font-display text-sm font-extrabold uppercase tracking-[0.1em] text-white">
                        {entry.label}
                      </span>
                      <span className="mt-0.5 block truncate text-xs text-white/35">
                        {entry.caption}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </nav>

        <div className="mt-10">
          {step === "universe" && <UniverseSelector />}
          {step === "mode" && <ModeSelector />}
          {step === "rules" && <SetupRules showErrors={showErrors} />}
          {step === "review" && <SetupReview />}
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-white/8 pt-8 sm:flex-row sm:items-center sm:justify-between">
          <button
            type="button"
            onClick={() => goTo(STEPS[Math.max(0, stepIndex - 1)].id)}
            disabled={stepIndex === 0}
            className="inline-flex min-h-12 items-center justify-center gap-2.5 rounded-full border border-white/14 bg-white/[0.045] px-7 text-sm font-bold tracking-[0.08em] text-white uppercase backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5 hover:border-white/30 hover:bg-white/[0.09] disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:translate-y-0"
          >
            <ArrowGlyph className="h-4 w-4 rotate-180" />
            Back
          </button>

          {step !== "review" ? (
            <button
              type="button"
              onClick={() => goTo(STEPS[Math.min(STEPS.length - 1, stepIndex + 1)].id)}
              className="group relative inline-flex min-h-12 items-center justify-center gap-2.5 overflow-hidden rounded-full bg-linear-to-r from-violet-500 via-indigo-500 to-cyan-400 px-8 text-sm font-bold tracking-[0.08em] text-white uppercase shadow-[0_16px_42px_-16px_rgba(139,92,246,0.85)] transition-all duration-300 hover:-translate-y-0.5"
            >
              <span className="pointer-events-none absolute inset-0 -translate-x-full bg-linear-to-r from-transparent via-white/28 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
              <span className="relative z-10">
                {step === "universe"
                  ? "Continue to modes"
                  : step === "mode"
                    ? "Continue to rules"
                    : "Review the setup"}
              </span>
              <ArrowGlyph className="relative z-10 h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </button>
          ) : (
            <Link
              href="/arena"
              className="group relative inline-flex min-h-12 items-center justify-center gap-2.5 overflow-hidden rounded-full bg-linear-to-r from-violet-500 via-indigo-500 to-cyan-400 px-8 text-sm font-bold tracking-[0.08em] text-white uppercase shadow-[0_16px_42px_-16px_rgba(139,92,246,0.85)] transition-all duration-300 hover:-translate-y-0.5"
            >
              <span className="pointer-events-none absolute inset-0 -translate-x-full bg-linear-to-r from-transparent via-white/28 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
              <span className="relative z-10">Enter the Draft Arena</span>
              <ArrowGlyph className="relative z-10 h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
