"use client";

import { useState } from "react";

import { useDraftSetup } from "@/components/draft/draft-setup-context";
import { PoolPreview } from "@/components/draft/pool-preview";
import {
  NumberStepper,
  SegmentedControl,
  TextField,
} from "@/components/ui/form-controls";
import { CheckGlyph } from "@/components/ui/glyphs";
import {
  CHARACTER_CATEGORIES,
  CPU_DIFFICULTIES,
  MAX_PASSES,
  MIN_PASSES,
  TEAM_SIZES,
  type CharacterCategory,
  type CpuDifficulty,
  type TeamSize,
} from "@/lib/draft-config";
import { DRAFT_MODE_MAP } from "@/lib/draft-modes";
import { UNIVERSE_MAP } from "@/lib/universes";

const TEAM_SIZE_HINTS: Record<TeamSize, string> = {
  3: "A three round board. Fast and brutal.",
  5: "The standard board. One slot per core role.",
  10: "The full board. Long drafts, deeper argument.",
};

export function SetupRules({ showErrors = false }: { showErrors?: boolean }) {
  const { setup, update, errors } = useDraftSetup();
  const [touched, setTouched] = useState({
    player1Name: false,
    player2Name: false,
  });

  const mode = DRAFT_MODE_MAP[setup.mode];
  const universe = UNIVERSE_MAP[setup.universe];
  const accent = universe.accent;
  const isLocal = setup.mode === "local";
  const isCpu = setup.mode === "cpu";
  const modeLocked = mode.status !== "available";

  const player1Error =
    touched.player1Name || showErrors ? errors.player1Name : undefined;
  const player2Error =
    (touched.player2Name || showErrors) && isLocal
      ? errors.player2Name
      : undefined;
  const nameIssueVisible =
    showErrors &&
    (Boolean(errors.player1Name) || (isLocal && Boolean(errors.player2Name)));
  const nameIssueMessage = isLocal
    ? "Both player names are required before the review step can open."
    : isCpu
      ? "Your player name is required before the review step can open."
      : "A player name is required before the review step can open.";

  return (
    <div className="grid gap-8 lg:grid-cols-[1.45fr_0.95fr]">
      <div className="space-y-8">
        {showErrors && errors.mode && (
          <div
            role="alert"
            className="rounded-2xl border border-amber-600/25 bg-amber-50/90 px-5 py-4 text-sm font-semibold text-amber-950"
          >
            {errors.mode}
          </div>
        )}

        {nameIssueVisible && (
          <div
            role="alert"
            className="rounded-2xl border border-rose-600/20 bg-rose-50/90 px-5 py-4 text-sm font-semibold text-rose-900"
          >
            {nameIssueMessage}
          </div>
        )}

        <section className="surface-bright rounded-[2rem] p-6 sm:p-8">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <h3 className="font-display text-lg font-extrabold uppercase tracking-[0.08em] text-ink-on-bright">
              Players
            </h3>
            <span className="text-xs text-ink-on-bright/45">
              {mode.setupNote}
            </span>
          </div>

          <div className="mt-6 grid gap-6 sm:grid-cols-2">
            <TextField
              label={isCpu ? "Your name" : "Player 1 name"}
              hint={isCpu ? "Player seat" : "Your side"}
              value={setup.player1Name}
              onChange={(value) => update({ player1Name: value })}
              onBlur={() =>
                setTouched((current) => ({ ...current, player1Name: true }))
              }
              placeholder="e.g. Aditi"
              error={player1Error}
              accent={accent}
              tone="light"
            />

            {isLocal ? (
              <TextField
                label="Player 2 name"
                hint="Same device"
                value={setup.player2Name}
                onChange={(value) => update({ player2Name: value })}
                onBlur={() =>
                  setTouched((current) => ({ ...current, player2Name: true }))
                }
                placeholder="e.g. Salvi"
                error={player2Error}
                accent={accent}
                tone="light"
              />
            ) : (
              <div className="rounded-2xl border border-dashed border-ink-on-bright/15 bg-white/55 px-5 py-4">
                <p className="font-display text-[0.68rem] font-bold uppercase tracking-[0.28em] text-ink-on-bright/45">
                  Player 2 seat
                </p>
                <p className="mt-2 text-sm leading-relaxed text-ink-on-bright/65">
                  {isCpu
                    ? "Taken by the CPU. The difficulty decides how hard it fights."
                    : "Not needed for this mode."}
                </p>
              </div>
            )}
          </div>

          {isCpu && (
            <div className="mt-8">
              <SegmentedControl<CpuDifficulty>
                label="CPU difficulty"
                hint="How sharp the machine plays"
                value={setup.cpuDifficulty}
                options={CPU_DIFFICULTIES.map((difficulty) => ({
                  value: difficulty.id,
                  label: difficulty.label,
                  blurb: difficulty.blurb,
                }))}
                onChange={(value) => update({ cpuDifficulty: value })}
                accent={
                  CPU_DIFFICULTIES.find(
                    (difficulty) => difficulty.id === setup.cpuDifficulty,
                  )?.accent
                }
                gridClass="grid-cols-1 sm:grid-cols-3"
                tone="light"
              />
            </div>
          )}
        </section>

        <section className="surface-bright rounded-[2rem] p-6 sm:p-8">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <h3 className="font-display text-lg font-extrabold uppercase tracking-[0.08em] text-ink-on-bright">
              Draft rules
            </h3>
            <span className="text-xs text-ink-on-bright/45">
              {universe.name} pool
            </span>
          </div>

          <div className="mt-6 grid gap-7 sm:grid-cols-2">
            <SegmentedControl<TeamSize>
              label="Team size"
              value={setup.teamSize}
              options={TEAM_SIZES.map((size) => ({
                value: size,
                label: `${size}`,
                blurb: TEAM_SIZE_HINTS[size],
              }))}
              onChange={(value) => update({ teamSize: value })}
              accent={accent}
              gridClass="grid-cols-1 sm:grid-cols-3"
              tone="light"
            />

            <NumberStepper
              label="Passes"
              hint={`${MIN_PASSES} to ${MAX_PASSES}`}
              value={setup.passes}
              min={MIN_PASSES}
              max={MAX_PASSES}
              onChange={(value) => update({ passes: value })}
              accent={accent}
              tone="light"
            />
          </div>

          <div className="mt-7">
            <SegmentedControl<CharacterCategory>
              label="Character category"
              hint="Filters the draw pool"
              value={setup.category}
              options={CHARACTER_CATEGORIES.map((category) => ({
                value: category.id,
                label: category.label,
                blurb: category.blurb,
              }))}
              onChange={(value) => update({ category: value })}
              accent={accent}
              gridClass="grid-cols-1 sm:grid-cols-3"
              tone="light"
            />
          </div>

          <div className="mt-7">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <span className="font-display text-[0.68rem] font-bold uppercase tracking-[0.28em] text-ink-on-bright/60">
                Role selection
              </span>
              <span className="text-xs text-ink-on-bright/45">
                {universe.name} roles
              </span>
            </div>

            <div className="mt-3 flex max-h-64 flex-wrap gap-2 overflow-y-auto pr-1">
              <RoleChip
                label="Any role"
                selected={setup.role === "any"}
                onSelect={() => update({ role: "any" })}
                accent={accent}
              />

              {universe.roles.map((role) => (
                <RoleChip
                  key={role}
                  label={role}
                  selected={setup.role === role}
                  onSelect={() => update({ role })}
                  accent={accent}
                />
              ))}
            </div>

            {errors.role && (
              <p className="mt-2 text-xs font-semibold tracking-[0.04em] text-rose-700">
                {errors.role}
              </p>
            )}
          </div>
        </section>
      </div>

      <aside className="space-y-4">
        <PoolPreview />

        <div className="surface-bright relative overflow-hidden rounded-[2rem] p-7 sm:p-8">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-14 -top-14 h-48 w-48 rounded-full opacity-45 blur-[60px]"
            style={{ background: accent }}
          />

          <div className="relative flex flex-wrap items-center justify-between gap-2">
            <p className="font-display text-[0.62rem] font-bold uppercase tracking-[0.28em] text-ink-on-bright/45">
              How this mode plays out
            </p>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[0.56rem] font-bold uppercase tracking-[0.12em] ${
                modeLocked
                  ? "border-amber-600/25 bg-amber-50/90 text-amber-950"
                  : "border-emerald-600/20 bg-emerald-50/90 text-emerald-900"
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  modeLocked ? "bg-amber-500" : "bg-emerald-500"
                }`}
              />
              {modeLocked ? "Coming soon" : "Playable now"}
            </span>
          </div>

          <h3 className="relative mt-4 font-display text-2xl font-extrabold uppercase tracking-[0.02em] text-ink-on-bright">
            {mode.name}
          </h3>

          <ul className="relative mt-5 space-y-3">
            {[
              `Universe: ${universe.name}`,
              `Team size: ${setup.teamSize}`,
              `Passes per player: ${setup.passes}`,
              `Category: ${
                CHARACTER_CATEGORIES.find((item) => item.id === setup.category)
                  ?.label
              }`,
              `Role: ${setup.role === "any" ? "Any role" : setup.role}`,
              `Seats: ${
                isLocal
                  ? "Player 1 and Player 2"
                  : isCpu
                    ? "Player 1 and the CPU"
                    : "Locked"
              }`,
            ].map((line) => (
              <li key={line} className="flex items-start gap-3">
                <span
                  className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full"
                  style={{ background: accent }}
                />
                <span className="text-sm leading-relaxed text-ink-on-bright/65">
                  {line}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-[2rem] border border-amber-600/20 bg-amber-50/80 p-6">
          <p className="font-display text-[0.62rem] font-bold uppercase tracking-[0.28em] text-amber-900">
            Not in this mode
          </p>
          <ul className="mt-4 space-y-2.5 text-sm text-amber-950/70">
            {[
              isLocal ? null : "Player 2 name",
              isCpu ? null : "CPU difficulty",
              "Online accounts and live presence",
              "Tournament brackets and auctions",
            ]
              .filter(Boolean)
              .map((line) => (
                <li key={line as string} className="flex items-center gap-2.5">
                  <span className="h-1 w-1 rounded-full bg-amber-800/40" />
                  {line as string}
                </li>
              ))}
          </ul>
        </div>
      </aside>
    </div>
  );
}

function RoleChip({
  label,
  selected,
  onSelect,
  accent,
}: {
  label: string;
  selected: boolean;
  onSelect: () => void;
  accent: string;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={`inline-flex min-h-10 items-center gap-1.5 rounded-xl border px-3.5 py-2.5 text-xs font-semibold uppercase tracking-[0.08em] transition-all duration-200 ${
        selected
          ? "text-ink-on-bright"
          : "border-ink-on-bright/10 bg-white/65 text-ink-on-bright/55 hover:border-brand-violet/30 hover:bg-white hover:text-ink-on-bright"
      }`}
      style={
        selected
          ? {
              borderColor: `${accent}99`,
              background: `${accent}1f`,
              boxShadow: `0 10px 26px -18px ${accent}`,
            }
          : undefined
      }
    >
      {selected && <CheckGlyph className="h-3.5 w-3.5" />}
      {label}
    </button>
  );
}
