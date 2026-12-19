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
  const [touched, setTouched] = useState({ player1Name: false, player2Name: false });

  const mode = DRAFT_MODE_MAP[setup.mode];
  const universe = UNIVERSE_MAP[setup.universe];
  const accent = universe.accent;
  const isLocal = setup.mode === "local";
  const isCpu = setup.mode === "cpu";

  const player1Error =
    touched.player1Name || showErrors ? errors.player1Name : undefined;
  const player2Error =
    (touched.player2Name || showErrors) && isLocal
      ? errors.player2Name
      : undefined;

  return (
    <div className="grid gap-8 lg:grid-cols-[1.45fr_0.95fr]">
      <div className="space-y-8">
        {showErrors && (errors.player1Name || errors.player2Name) && (
          <div className="rounded-2xl border border-rose-400/25 bg-rose-500/[0.06] px-5 py-4">
            <p className="text-sm font-semibold text-rose-200">
              The review step needs both player names before it can open.
            </p>
          </div>
        )}

        <section className="rounded-3xl border border-white/10 bg-white/[0.025] p-6 sm:p-8">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <h3 className="font-display text-lg font-extrabold uppercase tracking-[0.08em] text-white">
              Players
            </h3>
            <span className="text-xs text-white/35">{mode.setupNote}</span>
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
              />
            ) : (
              <div className="rounded-2xl border border-dashed border-white/12 bg-white/[0.02] px-5 py-4">
                <p className="font-display text-[0.68rem] font-bold uppercase tracking-[0.28em] text-white/35">
                  Player 2 seat
                </p>
                <p className="mt-2 text-sm text-white/60">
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
                accent={CPU_DIFFICULTIES.find(
                  (difficulty) => difficulty.id === setup.cpuDifficulty,
                )?.accent}
                gridClass="grid-cols-1 sm:grid-cols-3"
              />
            </div>
          )}
        </section>

        <section className="rounded-3xl border border-white/10 bg-white/[0.025] p-6 sm:p-8">
          <h3 className="font-display text-lg font-extrabold uppercase tracking-[0.08em] text-white">
            Draft rules
          </h3>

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
            />

            <NumberStepper
              label="Passes"
              hint={`${MIN_PASSES} to ${MAX_PASSES}`}
              value={setup.passes}
              min={MIN_PASSES}
              max={MAX_PASSES}
              onChange={(value) => update({ passes: value })}
              accent={accent}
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
            />
          </div>

          <div className="mt-7">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <span className="font-display text-[0.68rem] font-bold uppercase tracking-[0.28em] text-white/45">
                Role selection
              </span>
              <span className="text-xs text-white/30">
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
              <p className="mt-2 text-xs font-semibold tracking-[0.04em] text-rose-300">
                {errors.role}
              </p>
            )}
          </div>
        </section>
      </div>

      <aside className="space-y-4">
        <PoolPreview />

        <div
          className="relative overflow-hidden rounded-3xl border border-white/10 p-7 sm:p-8"
          style={{
            backgroundImage: `linear-gradient(150deg, ${accent}22 0%, rgba(255,255,255,0.02) 55%, ${accent}0d 100%)`,
          }}
        >
          <div
            className="pointer-events-none absolute -right-14 -top-14 h-48 w-48 rounded-full blur-[60px]"
            style={{ background: accent }}
          />

          <p className="relative font-display text-[0.62rem] font-bold tracking-[0.28em] text-white/35 uppercase">
            How this mode plays out
          </p>

          <h3 className="relative mt-4 font-display text-2xl font-extrabold uppercase tracking-[0.02em] text-white">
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
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-300" />
                <span className="text-sm text-white/60">{line}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-3xl border border-dashed border-amber-300/25 bg-amber-300/[0.04] p-6">
          <p className="font-display text-[0.62rem] font-bold tracking-[0.28em] text-amber-200/80 uppercase">
            Not in this mode
          </p>
          <ul className="mt-4 space-y-2.5 text-sm text-white/45">
            {[
              isLocal ? null : "Player 2 name",
              isCpu ? null : "CPU difficulty",
              "Online accounts and live presence",
              "Tournament brackets and auctions",
            ]
              .filter(Boolean)
              .map((line) => (
                <li key={line as string} className="flex items-center gap-2.5">
                  <span className="h-1 w-1 rounded-full bg-white/25" />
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
      className={`inline-flex min-h-10 items-center gap-1.5 rounded-xl border px-3.5 py-2.5 text-xs font-semibold tracking-[0.08em] uppercase transition-all duration-200 ${
        selected
          ? "text-white"
          : "border-white/10 bg-white/[0.025] text-white/45 hover:border-white/25 hover:text-white/80"
      }`}
      style={
        selected
          ? {
              borderColor: `${accent}99`,
              background: `${accent}26`,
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
