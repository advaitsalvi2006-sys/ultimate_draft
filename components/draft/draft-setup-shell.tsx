"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

import { FranchiseSelector } from "@/components/draft/franchise-selector";
import { useDraftSetup } from "@/components/draft/draft-setup-context";
import { ModeSelector } from "@/components/draft/mode-selector";
import { SetupReview } from "@/components/draft/setup-review";
import { SetupRules } from "@/components/draft/setup-rules";
import { UniverseSelector } from "@/components/draft/universe-selector";
import { ArrowGlyph, CheckGlyph } from "@/components/ui/glyphs";
import { Eyebrow } from "@/components/ui/primitives";
import {
  isFranchiseSelectionComplete,
  universeRequiresFranchise,
} from "@/lib/draft-franchise";
import { buildDraftConfig } from "@/lib/draft-config";
import { getDraftPoolPreview } from "@/lib/draft-pool-preview";
import { DRAFT_MODE_MAP } from "@/lib/draft-modes";
import { UNIVERSE_MAP } from "@/lib/universes";

type StepId = "universe" | "franchise" | "mode" | "rules" | "review";

const STEPS: { id: StepId; label: string; caption: string }[] = [
  { id: "universe", label: "Universe", caption: "Choose the pool" },
  { id: "franchise", label: "Franchise", caption: "Pick the roster" },
  { id: "mode", label: "Mode", caption: "Choose the format" },
  { id: "rules", label: "Rules", caption: "Name the players" },
  { id: "review", label: "Review", caption: "Lock the board" },
];

export function DraftSetupShell() {
  const { setup, errors, validate } = useDraftSetup();
  const [step, setStep] = useState<StepId>(() =>
    universeRequiresFranchise(setup.universe) ? "franchise" : "universe",
  );
  const [showErrors, setShowErrors] = useState(false);

  const universe = UNIVERSE_MAP[setup.universe];
  const mode = DRAFT_MODE_MAP[setup.mode];
  const requiresFranchise = universeRequiresFranchise(setup.universe);
  const steps = requiresFranchise
    ? STEPS
    : STEPS.filter((entry) => entry.id !== "franchise");
  const activeStep: StepId =
    step === "franchise" && !requiresFranchise ? "mode" : step;
  const stepIndex = steps.findIndex((entry) => entry.id === activeStep);
  const franchiseReady = isFranchiseSelectionComplete(setup);
  const config = useMemo(() => buildDraftConfig(setup), [setup]);
  const poolPreview = useMemo(() => getDraftPoolPreview(config), [config]);
  const hasErrors = Object.keys(errors).length > 0;
  const modeUnavailable = mode.status !== "available";
  const activeEntry = steps[stepIndex] ?? steps[0];
  const readyToStart = franchiseReady && poolPreview.isSufficient && !hasErrors;
  const poolStatus =
    requiresFranchise && !franchiseReady
      ? {
          label: "Franchise needed",
          dot: "bg-amber-300",
          className:
            "border-amber-300/25 bg-amber-300/[0.08] text-amber-100",
        }
      : !poolPreview.isSufficient
        ? {
            label:
              poolPreview.runtimeCharacterCount === 0
                ? "Empty pool"
                : `Pool short by ${poolPreview.shortfall}`,
            dot: "bg-amber-300",
            className:
              "border-amber-300/25 bg-amber-300/[0.08] text-amber-100",
          }
        : hasErrors && (activeStep === "rules" || activeStep === "review")
          ? {
              label: "Rules need attention",
              dot: "bg-amber-300",
              className:
                "border-amber-300/25 bg-amber-300/[0.08] text-amber-100",
            }
          : {
              label: "Pool ready",
              dot: "bg-emerald-300",
              className:
                "border-emerald-300/25 bg-emerald-300/[0.08] text-emerald-100",
            };
  const franchiseSummary = requiresFranchise
    ? franchiseReady
      ? (poolPreview.franchiseName ?? "Franchise selected")
      : "Franchise not selected"
    : "No franchise needed";
  const nextHint =
    activeStep === "mode" && modeUnavailable
      ? "Choose a playable mode"
      : activeStep === "universe"
        ? requiresFranchise
          ? "Choose a franchise"
          : "Choose a mode"
        : activeStep === "franchise"
          ? "Choose a mode"
          : activeStep === "mode"
            ? "Set players and rules"
            : activeStep === "rules"
              ? readyToStart && poolPreview.isSufficient
                ? "Review the setup"
                : "Resolve setup blockers"
              : readyToStart
                ? "Enter the arena"
                : "Resolve setup blockers";
  const blockedActionLabel = !franchiseReady
    ? "Select a franchise to continue"
    : modeUnavailable
      ? "Choose a playable mode to continue"
      : hasErrors
        ? "Complete setup to continue"
        : poolPreview.runtimeCharacterCount === 0
          ? "Empty pool — adjust rules"
          : !poolPreview.isSufficient
            ? `Pool short by ${poolPreview.shortfall} — adjust rules`
            : "Resolve setup to continue";

  function goTo(next: StepId) {
    const franchiseIndex = steps.findIndex((entry) => entry.id === "franchise");
    const nextIndex = steps.findIndex((entry) => entry.id === next);

    if (
      franchiseIndex !== -1 &&
      nextIndex > franchiseIndex &&
      !franchiseReady
    ) {
      setShowErrors(true);
      setStep("franchise");
      return;
    }

    if (next === "review") {
      const result = validate();
      setShowErrors(true);
      if (Object.keys(result).length > 0) {
        setStep("rules");
        return;
      }

      if (!poolPreview.isSufficient) {
        setStep("rules");
        return;
      }
    }

    setShowErrors(false);
    setStep(next);
  }

  return (
    <div className="relative pb-24 pt-28 sm:pt-32">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      >
        <div className="absolute inset-0 grid-lines [mask-image:radial-gradient(ellipse_at_top,black_10%,transparent_70%)]" />
        <div className="absolute inset-0 starfield opacity-50" />
        <div
          className="absolute -left-40 top-10 h-[30rem] w-[30rem] animate-aurora rounded-full blur-[130px]"
          style={{ background: `${universe.accent}33` }}
        />
        <div className="absolute -right-32 top-40 h-[26rem] w-[26rem] animate-aurora rounded-full bg-cyan-500/15 blur-[130px] [animation-delay:-7s]" />
      </div>

      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/"
            className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-ink-muted transition-colors hover:text-white"
          >
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/18 bg-white/[0.05] transition-colors hover:border-brand-cyan-soft/50">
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
            <span className="inline-flex items-center gap-2 rounded-full border border-white/16 bg-white/[0.07] px-3.5 py-1.5 text-[0.62rem] font-bold uppercase tracking-[0.18em] text-ink-muted">
              {mode.name}
            </span>
          </div>
        </div>

        <div className="mt-10 max-w-3xl">
          <Eyebrow>Draft setup</Eyebrow>
          <h1 className="mt-6 font-display text-[clamp(2.6rem,7vw,4.6rem)] font-extrabold uppercase leading-[0.9]">
            <span className="block text-ink">Set the board</span>
            <span className="gradient-text block">before the first pick</span>
          </h1>
          <p className="mt-6 text-balance-tight text-base leading-relaxed text-ink-muted sm:text-lg">
            Pick a universe and a franchise when the universe requires one,
            choose how the draft runs, then lock the rules. Every choice here
            carries straight into the Draft Arena.
          </p>
        </div>

        <nav aria-label="Setup steps" className="mt-12">
          <ol
            className={`grid gap-3 sm:grid-cols-2 ${
              requiresFranchise ? "lg:grid-cols-5" : "lg:grid-cols-4"
            }`}
          >
            {steps.map((entry, index) => {
              const active = entry.id === activeStep;
              const done = index < stepIndex;

              return (
                <li key={entry.id}>
                  <button
                    type="button"
                    onClick={() => goTo(entry.id)}
                    aria-current={active ? "step" : undefined}
                    className={`flex w-full items-center gap-3 rounded-2xl border px-4 py-3.5 text-left transition-all duration-300 ${
                      active
                        ? "surface-card-strong border-brand-cyan-soft/40"
                        : "border-white/14 bg-white/[0.045] hover:border-white/30 hover:bg-white/[0.08]"
                    }`}
                  >
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border font-display text-xs font-extrabold tracking-[0.06em] transition-colors ${
                        active
                          ? "border-transparent text-white"
                          : done
                            ? "border-brand-cyan/45 bg-brand-cyan/15 text-brand-cyan-soft"
                            : "border-white/16 bg-white/[0.07] text-ink-faint"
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
                      <span className="block font-display text-sm font-extrabold uppercase tracking-[0.1em] text-ink">
                        {entry.label}
                      </span>
                      <span className="mt-0.5 block truncate text-xs text-ink-faint">
                        {entry.caption}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </nav>

        <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-white/10 bg-white/[0.035] px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <p className="font-display text-[0.62rem] font-bold uppercase tracking-[0.18em] text-brand-cyan-soft">
              Step {String(stepIndex + 1).padStart(2, "0")} of{" "}
              {String(steps.length).padStart(2, "0")} · {activeEntry.label}
            </p>
            <p className="mt-1.5 flex flex-wrap gap-x-2 gap-y-1 text-xs leading-relaxed text-ink-muted">
              <span className="font-semibold text-white/80">
                {universe.name}
              </span>
              <span aria-hidden="true" className="text-white/25">
                ·
              </span>
              <span>{franchiseSummary}</span>
              <span aria-hidden="true" className="text-white/25">
                ·
              </span>
              <span>{mode.name}</span>
              <span aria-hidden="true" className="text-white/25">
                ·
              </span>
              <span>Next: {nextHint}</span>
            </p>
          </div>
          <span
            role="status"
            aria-live="polite"
            className={`inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-[0.58rem] font-bold uppercase tracking-[0.12em] ${poolStatus.className}`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${poolStatus.dot}`} />
            {poolStatus.label}
          </span>
        </div>

        <div className="mt-10">
          {activeStep === "universe" && <UniverseSelector />}
          {activeStep === "franchise" && requiresFranchise && (
            <FranchiseSelector showErrors={showErrors} />
          )}
          {activeStep === "mode" && <ModeSelector />}
          {activeStep === "rules" && <SetupRules showErrors={showErrors} />}
          {activeStep === "review" && <SetupReview />}
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-white/12 pt-8 sm:flex-row sm:items-center sm:justify-between">
          <button
            type="button"
            onClick={() => goTo(steps[Math.max(0, stepIndex - 1)].id)}
            disabled={stepIndex === 0}
            className="button-secondary inline-flex min-h-12 items-center justify-center gap-2.5 rounded-full px-7 text-sm font-bold tracking-[0.08em] uppercase transition-all duration-300 hover:-translate-y-0.5 hover:brightness-[1.03] disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:translate-y-0"
          >
            <ArrowGlyph className="h-4 w-4 rotate-180" />
            Back
          </button>

          {activeStep !== "review" ? (
            <button
              type="button"
              onClick={() =>
                goTo(steps[Math.min(steps.length - 1, stepIndex + 1)].id)
              }
              disabled={activeStep === "mode" && modeUnavailable}
              className="button-primary group relative inline-flex min-h-12 items-center justify-center gap-2.5 overflow-hidden rounded-full px-8 text-sm font-bold tracking-[0.08em] uppercase transition-all duration-300 hover:-translate-y-0.5 hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0 disabled:hover:brightness-100"
            >
              <span className="pointer-events-none absolute inset-0 -translate-x-full bg-linear-to-r from-transparent via-white/35 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
              <span className="relative z-10">
                {activeStep === "mode" && modeUnavailable
                  ? "Choose a playable mode"
                  : activeStep === "universe"
                    ? requiresFranchise
                      ? "Continue to franchises"
                      : "Continue to modes"
                    : activeStep === "franchise"
                      ? "Continue to modes"
                      : activeStep === "mode"
                        ? "Continue to rules"
                        : "Review the setup"}
              </span>
              <ArrowGlyph className="relative z-10 h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </button>
          ) : readyToStart ? (
            <Link
              href="/arena"
              className="button-primary group relative inline-flex min-h-12 items-center justify-center gap-2.5 overflow-hidden rounded-full px-8 text-sm font-bold tracking-[0.08em] uppercase transition-all duration-300 hover:-translate-y-0.5 hover:brightness-110"
            >
              <span className="pointer-events-none absolute inset-0 -translate-x-full bg-linear-to-r from-transparent via-white/35 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
              <span className="relative z-10">Enter the Draft Arena</span>
              <ArrowGlyph className="relative z-10 h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
          ) : (
            <button
              type="button"
              disabled
              className="inline-flex min-h-12 max-w-full cursor-not-allowed items-center justify-center rounded-full border border-amber-300/35 bg-amber-300/10 px-6 text-center text-xs font-bold leading-snug tracking-[0.06em] text-amber-100 uppercase sm:px-8 sm:text-sm sm:tracking-[0.08em]"
            >
              {blockedActionLabel}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
