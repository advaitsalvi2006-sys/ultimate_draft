"use client";

import Link from "next/link";
import { useMemo } from "react";

import { useDraftArena } from "@/components/draft/draft-arena-context";
import { CharacterCard } from "@/components/arena/character-card";
import { TeamPanel } from "@/components/arena/team-panel";
import { ArrowGlyph, CheckGlyph, CpuGlyph, TrophyGlyph, UsersGlyph } from "@/components/ui/glyphs";
import { Eyebrow } from "@/components/ui/primitives";
import { FRANCHISE_MAP } from "@/lib/catalog/franchises";
import { CHARACTER_CATEGORIES, CPU_DIFFICULTIES } from "@/lib/draft-config";
import type { DraftPlayerId, DraftState } from "@/lib/draft-engine";
import {
  assignableSlots,
  currentCharacter,
  currentRound,
  filledSlots,
  remainingPoolSize,
  totalRounds,
  totalSlots,
} from "@/lib/draft-engine";
import { DRAFT_MODE_MAP } from "@/lib/draft-modes";
import { UNIVERSE_MAP } from "@/lib/universes";

const SEAT_ACCENT: Record<
  DraftPlayerId,
  { accent: string; accent2: string; label: string }
> = {
  player1: { accent: "#8b5cf6", accent2: "#a78bfa", label: "Player 1" },
  player2: { accent: "#22d3ee", accent2: "#67e8f9", label: "Player 2" },
};

function StatChip({
  label,
  value,
  accent,
}: {
  label: string;
  value: string;
  accent: string;
}) {
  return (
    <div className="rounded-2xl border border-white/8 bg-white/[0.025] px-4 py-3">
      <p className="font-display text-[0.55rem] font-bold uppercase tracking-[0.24em] text-white/35">
        {label}
      </p>
      <p
        className="mt-1 font-display text-lg font-extrabold uppercase tracking-[0.04em]"
        style={{ color: accent }}
      >
        {value}
      </p>
    </div>
  );
}

function ProgressBar({
  filled,
  total,
  accent,
  accent2,
}: {
  filled: number;
  total: number;
  accent: string;
  accent2: string;
}) {
  const percent = total === 0 ? 0 : Math.round((filled / total) * 100);

  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <span className="font-display text-[0.6rem] font-bold uppercase tracking-[0.28em] text-white/40">
          Draft progress
        </span>
        <span className="font-display text-[0.6rem] font-bold uppercase tracking-[0.2em] text-white/55">
          {filled}/{total} picks · {percent}%
        </span>
      </div>

      <div
        className="mt-2.5 h-2 overflow-hidden rounded-full bg-white/8"
        role="progressbar"
        aria-label="Overall draft progress"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={filled}
      >
        <div
          className="h-full rounded-full transition-[width] duration-700"
          style={{
            width: `${percent}%`,
            background: `linear-gradient(90deg, ${accent}, ${accent2})`,
          }}
        />
      </div>
    </div>
  );
}

function LiveTurnStrip({
  draft,
  seat,
  cpuThinking,
  filled,
  slots,
}: {
  draft: DraftState;
  seat: { accent: string; accent2: string; label: string };
  cpuThinking: boolean;
  filled: number;
  slots: number;
}) {
  const current = draft.players[draft.currentPlayer];
  const primary =
    draft.phase === "complete"
      ? "Draft complete"
      : draft.phase === "pool-empty"
        ? "Pool exhausted"
        : `On turn · ${current.name}`;
  const secondary =
    draft.phase === "complete"
      ? "Both rosters are locked"
      : draft.phase === "pool-empty"
        ? "Restart the draft for a fresh roster"
        : cpuThinking
          ? "Ultimate CPU is choosing"
          : draft.phase === "awaiting-assignment"
            ? "Place the revealed fighter"
            : "Drawing the next fighter";

  return (
    <div
      role="status"
      aria-live="polite"
      className="surface-bright sticky top-20 z-30 mt-5 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-2xl px-4 py-3 shadow-[0_22px_54px_-30px_rgba(3,8,31,0.9)] lg:top-24"
      style={{ borderColor: `${seat.accent}55` }}
    >
      <div className="flex min-w-0 items-center gap-3">
        <span
          aria-hidden="true"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/60 text-white shadow-[0_12px_26px_-16px_rgba(18,23,51,0.8)]"
          style={{
            background: `linear-gradient(135deg, ${seat.accent}, ${seat.accent2})`,
          }}
        >
          {cpuThinking ? (
            <CpuGlyph className="h-5 w-5" />
          ) : (
            <UsersGlyph className="h-5 w-5" />
          )}
        </span>
        <span className="min-w-0">
          <span className="block truncate font-display text-base font-extrabold uppercase leading-none tracking-[0.04em] text-ink-on-bright">
            {primary}
          </span>
          <span className="mt-1 block truncate text-xs text-ink-on-bright/55">
            {secondary}
          </span>
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        <span className="inline-flex items-center rounded-full border border-ink-on-bright/10 bg-white/70 px-2.5 py-1 font-display text-[0.56rem] font-bold uppercase tracking-[0.12em] text-ink-on-bright/65">
          {filled}/{slots} picks
        </span>
        <span className="inline-flex items-center rounded-full border border-ink-on-bright/10 bg-white/70 px-2.5 py-1 font-display text-[0.56rem] font-bold uppercase tracking-[0.12em] text-ink-on-bright/65">
          Round {currentRound(draft)}/{totalRounds(draft)}
        </span>
        <span className="inline-flex items-center rounded-full border border-ink-on-bright/10 bg-white/70 px-2.5 py-1 font-display text-[0.56rem] font-bold uppercase tracking-[0.12em] text-ink-on-bright/65">
          {remainingPoolSize(draft)} in pool
        </span>
        <span
          className="inline-flex items-center rounded-full border px-2.5 py-1 font-display text-[0.56rem] font-bold uppercase tracking-[0.12em]"
          style={{
            borderColor: `${seat.accent}33`,
            background: `${seat.accent}12`,
            color: seat.accent === "#22d3ee" ? "#0e7490" : seat.accent,
          }}
        >
          {current.passesRemaining} pass{current.passesRemaining === 1 ? "" : "es"}
        </span>
      </div>
    </div>
  );
}

export function ArenaShell() {
  const {
    draft,
    error,
    ready,
    config,
    errors,
    poolPreview,
    start,
    assign,
    pass,
    restart,
  } = useDraftArena();

  const universe = UNIVERSE_MAP[config.universe];
  const mode = DRAFT_MODE_MAP[config.mode];
  const categoryLabel =
    CHARACTER_CATEGORIES.find((item) => item.id === config.rules.category)
      ?.label ?? "All";
  const franchiseName = config.franchiseId
    ? (FRANCHISE_MAP[config.franchiseId]?.name ?? config.franchiseId)
    : null;
  const scopeName = franchiseName
    ? `${universe.name} · ${franchiseName}`
    : universe.name;
  const cpuDifficultyLabel = config.cpu
    ? (CPU_DIFFICULTIES.find((item) => item.id === config.cpu?.difficulty)
        ?.label ?? config.cpu.difficulty)
    : null;

  const seat = draft ? SEAT_ACCENT[draft.currentPlayer] : SEAT_ACCENT.player1;
  const character = draft ? currentCharacter(draft) : null;
  const cpuThinking = Boolean(
    draft && config.mode === "cpu" && draft.currentPlayer === "player2",
  );
  const player1Seat = config.mode === "cpu" ? "You" : "Player 1";
  const player2Seat = config.mode === "cpu" ? "CPU" : "Player 2";

  const assignable = useMemo(
    () =>
      draft && !cpuThinking
        ? assignableSlots(draft).map((slot) => slot.id)
        : [],
    [cpuThinking, draft],
  );

  const setupBlocked =
    Object.keys(errors).length > 0 || !poolPreview.isSufficient;

  const filled = draft ? filledSlots(draft) : 0;
  const slots = draft ? totalSlots(draft) : config.rules.teamSize * 2;
  const draftFinished =
    draft?.phase === "complete" || draft?.phase === "pool-empty";
  const player1Order =
    draft?.currentPlayer === "player1"
      ? "order-2 lg:order-1"
      : "order-3 lg:order-1";
  const player2Order =
    draft?.currentPlayer === "player2"
      ? "order-2 lg:order-3"
      : "order-3 lg:order-3";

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
            href="/draft"
            className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-white/45 transition-colors hover:text-white"
          >
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/12 transition-colors hover:border-white/30">
              <ArrowGlyph className="h-4 w-4 rotate-180" />
            </span>
            Back to setup
          </Link>

          <div className="flex flex-wrap items-center gap-2.5">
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
            {franchiseName && (
              <span className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.04] px-3.5 py-1.5 text-[0.62rem] font-bold uppercase tracking-[0.18em] text-white/60">
                {franchiseName}
              </span>
            )}
            <span className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.04] px-3.5 py-1.5 text-[0.62rem] font-bold uppercase tracking-[0.18em] text-white/60">
              {mode.name}
              {config.mode === "cpu" && cpuDifficultyLabel
                ? ` · ${cpuDifficultyLabel}`
                : ""}
            </span>

            {draft && (
              <button
                type="button"
                onClick={restart}
                className="inline-flex min-h-10 items-center gap-2 rounded-full border border-white/12 bg-white/[0.04] px-3.5 py-1.5 text-[0.62rem] font-bold uppercase tracking-[0.18em] text-white/60 transition-colors hover:border-cyan-300/40 hover:text-white"
              >
                Restart draft
              </button>
            )}
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-3xl">
            <Eyebrow>Live · Draft arena</Eyebrow>
            <h1 className="mt-4 font-display text-[clamp(2.3rem,6vw,4rem)] font-extrabold uppercase leading-[0.9]">
              <span className="block text-white">The board is</span>
              <span className="gradient-text block">live</span>
            </h1>
            <p className="mt-4 text-balance-tight text-base leading-relaxed text-white/55 sm:text-lg">
              Draw from the {scopeName} pool, place every fighter in a role and
              leave nothing on the table.
            </p>
          </div>

          <div className="grid w-full max-w-md grid-cols-2 gap-3 sm:w-auto sm:grid-cols-4">
            <StatChip
              label="Team size"
              value={`${config.rules.teamSize}`}
              accent="#a78bfa"
            />
            <StatChip
              label="Passes"
              value={`${config.rules.passes}`}
              accent="#67e8f9"
            />
            <StatChip label="Pool" value={categoryLabel} accent="#fbbf24" />
            <StatChip
              label="Round"
              value={draft ? `${currentRound(draft)}/${totalRounds(draft)}` : "—"}
              accent="#f0abfc"
            />
          </div>
        </div>

        <div className="mt-8">
          <ProgressBar
            filled={filled}
            total={slots}
            accent={seat.accent}
            accent2={seat.accent2}
          />
        </div>

        {draft && (
          <LiveTurnStrip
            draft={draft}
            seat={seat}
            cpuThinking={cpuThinking}
            filled={filled}
            slots={slots}
          />
        )}

        {error && (
          <div className="mt-6 rounded-2xl border border-rose-400/25 bg-rose-500/[0.07] px-5 py-4">
            <p className="text-sm font-semibold text-rose-200">{error}</p>
          </div>
        )}

        {!ready ? (
          <div className="surface-bright mt-10 rounded-[1.75rem] p-10 text-center">
            <p className="font-display text-sm font-extrabold uppercase tracking-[0.24em] text-ink-on-bright/45">
              Loading the board…
            </p>
          </div>
        ) : !draft ? (
          <div className="mt-10 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
            <div className="surface-bright relative overflow-hidden rounded-[1.75rem] p-7 sm:p-9">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-16 -top-16 h-52 w-52 rounded-full blur-[64px]"
                style={{ background: `${universe.accent}33` }}
              />
              <div className="relative">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[0.62rem] font-bold uppercase tracking-[0.16em] shadow-[inset_0_1px_0_rgba(255,255,255,0.5)] ${
                    setupBlocked
                      ? "border-amber-600/25 bg-amber-50/90 text-amber-950"
                      : "border-emerald-600/20 bg-emerald-50/90 text-emerald-900"
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      setupBlocked ? "bg-amber-500" : "bg-emerald-500"
                    }`}
                  />
                  {setupBlocked ? "Blocked" : "Ready"}
                </span>
                <h2 className="mt-5 font-display text-3xl font-extrabold uppercase tracking-[0.02em] text-ink-on-bright">
                  {config.players.one} vs {config.players.two ?? "Player 2"}
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-ink-on-bright/65">
                {scopeName} pool · {categoryLabel} only ·{" "}
                {config.rules.teamSize} characters per team ·{" "}
                {config.rules.passes} passes per player.
                {config.mode === "cpu" && cpuDifficultyLabel
                  ? ` CPU difficulty: ${cpuDifficultyLabel}.`
                  : ""}
                {config.rules.role !== "any"
                  ? ` The ${config.rules.role} slot is locked for the first pick.`
                  : ""}
              </p>

              {setupBlocked && (
                <div className="mt-6 rounded-2xl border border-amber-600/20 bg-amber-50/85 p-5">
                  <p className="font-display text-[0.6rem] font-bold uppercase tracking-[0.24em] text-amber-900">
                    Setup needs attention
                  </p>
                  <ul className="mt-3 space-y-2 text-sm text-amber-950/70">
                    {Object.entries(errors).map(([field, message]) => (
                      <li key={field} className="flex items-start gap-3">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-300" />
                        {message}
                      </li>
                    ))}
                    {!poolPreview.isSufficient && (
                      <li className="flex items-start gap-3">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-300" />
                        {poolPreview.reason}
                      </li>
                    )}
                  </ul>
                  <Link
                    href="/draft"
                    className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-full border border-ink-on-bright/15 bg-white/70 px-5 py-2.5 text-xs font-bold uppercase tracking-[0.12em] text-ink-on-bright transition-colors hover:border-cyan-700/40"
                  >
                    Open draft setup
                    <ArrowGlyph className="h-3.5 w-3.5" />
                  </Link>
                </div>
              )}

              <button
                type="button"
                onClick={start}
                disabled={setupBlocked}
                className="button-primary group relative mt-7 inline-flex min-h-13 w-full items-center justify-center gap-2.5 overflow-hidden rounded-full px-8 text-sm font-bold tracking-[0.1em] uppercase transition-all duration-300 hover:-translate-y-0.5 hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:translate-y-0 disabled:hover:brightness-100 sm:w-auto"
              >
                <span className="pointer-events-none absolute inset-0 -translate-x-full bg-linear-to-r from-transparent via-white/35 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
                <span className="relative z-10">Start the draft</span>
                <ArrowGlyph className="relative z-10 h-4 w-4" />
              </button>
              </div>
            </div>

            <div className="surface-bright relative overflow-hidden rounded-[1.75rem] p-7 sm:p-9">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -left-16 -top-16 h-48 w-48 rounded-full blur-[60px]"
                style={{ background: `${universe.accent2}2b` }}
              />
              <div className="relative">
                <p className="font-display text-[0.6rem] font-bold uppercase tracking-[0.28em] text-ink-on-bright/45">
                How the board runs
              </p>
              <ol className="mt-5 space-y-4">
                {[
                  config.mode === "cpu"
                    ? "The player draws from the pool while the CPU evaluates the board."
                    : "The active player draws a random character from the pool.",
                  "The reveal locks until the character is placed or passed.",
                  config.mode === "cpu"
                    ? "The CPU selects a character, assigns a valid role and continues automatically."
                    : "Placing fills one open role. Filled roles can never be overwritten.",
                  "A pass returns the character to the pool and redraws it.",
                  "Turns alternate until every slot on both teams is filled.",
                ].map((line, index) => (
                  <li key={line} className="flex gap-4">
                    <span className="font-display text-xs font-extrabold tracking-[0.12em] text-[#5b36d6]">
                      0{index + 1}
                    </span>
                    <span className="text-sm leading-relaxed text-ink-on-bright/65">
                      {line}
                    </span>
                  </li>
                ))}
              </ol>
              </div>
            </div>
          </div>
        ) : (
          <div className="mt-10 grid gap-6 lg:grid-cols-[1fr_1.25fr_1fr] lg:items-start">
            <TeamPanel
              player={draft.players.player1}
              seat={player1Seat}
              accent={SEAT_ACCENT.player1.accent}
              accent2={SEAT_ACCENT.player1.accent2}
              active={!draftFinished && draft.currentPlayer === "player1"}
              assignableSlotIds={assignable}
              onSelectSlot={assign}
              className={player1Order}
            />

            <div className="order-1 space-y-5 lg:order-2 lg:sticky lg:top-40">
              {draft.phase === "complete" && (
                <div className="surface-bright relative overflow-hidden rounded-[1.75rem] px-5 py-5">
                  <div className="flex items-start gap-3">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-emerald-600/20 bg-emerald-50 text-emerald-800">
                      <TrophyGlyph className="h-6 w-6" />
                    </span>
                    <div>
                      <p className="font-display text-[0.6rem] font-bold uppercase tracking-[0.24em] text-emerald-800">
                        Draft complete
                      </p>
                      <p className="mt-1.5 text-sm leading-relaxed text-ink-on-bright/65">
                        Both rosters are locked. Start the battle to score every
                        role and declare the winner.
                      </p>
                    </div>
                  </div>
                  <Link
                    href="/results"
                    className="button-primary group relative mt-4 inline-flex min-h-12 w-full items-center justify-center gap-2 overflow-hidden rounded-full px-6 text-xs font-bold tracking-[0.12em] uppercase transition-all duration-300 hover:-translate-y-0.5 hover:brightness-110 sm:w-auto"
                  >
                    <span className="pointer-events-none absolute inset-0 -translate-x-full bg-linear-to-r from-transparent via-white/35 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
                    <span className="relative z-10">Start the battle</span>
                    <ArrowGlyph className="relative z-10 h-4 w-4" />
                  </Link>
                </div>
              )}

              {draft.phase === "pool-empty" && (
                <div className="surface-bright rounded-[1.75rem] border-amber-600/25 px-5 py-4">
                  <p className="font-display text-[0.6rem] font-bold uppercase tracking-[0.24em] text-amber-900">
                    Pool exhausted
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink-on-bright/65">
                    The {scopeName} pool ran out with {slots - filled} slot
                    {slots - filled === 1 ? "" : "s"} still open. Restart the
                    draft for a fresh roster.
                  </p>
                </div>
              )}

              <div
                className="surface-bright relative overflow-hidden rounded-[1.75rem] px-5 py-4"
                style={{ borderColor: `${seat.accent}55` }}
              >
                <span
                  aria-hidden="true"
                  className="absolute inset-y-0 left-0 w-1"
                  style={{
                    background: `linear-gradient(180deg, ${seat.accent}, ${seat.accent2})`,
                  }}
                />
                <div className="flex flex-wrap items-center justify-between gap-3 pl-2">
                  <div className="min-w-0">
                    <p className="flex items-center gap-1.5 font-display text-[0.58rem] font-bold uppercase tracking-[0.28em] text-ink-on-bright/45">
                      <span
                        aria-hidden="true"
                        className="h-2 w-2 rounded-full"
                        style={{ background: seat.accent }}
                      />
                      {draft.phase === "complete"
                        ? "Final state"
                        : draft.phase === "pool-empty"
                          ? "Stopped"
                          : "On turn"}
                    </p>
                    <p className="mt-1 truncate font-display text-2xl font-extrabold uppercase leading-none tracking-[0.04em] text-ink-on-bright">
                      {draft.players[draft.currentPlayer].name}
                    </p>
                    {cpuThinking && (
                      <p className="mt-1.5 flex items-center gap-1.5 text-xs font-semibold text-amber-900">
                        <CpuGlyph className="h-3.5 w-3.5 animate-pulse" />
                        Ultimate CPU is thinking...
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="inline-flex items-center rounded-full border border-ink-on-bright/10 bg-white/70 px-2.5 py-1 text-[0.56rem] font-bold uppercase tracking-[0.13em] text-ink-on-bright/65">
                      {remainingPoolSize(draft)} in pool
                    </span>
                    <span
                      className="inline-flex items-center rounded-full border px-2.5 py-1 text-[0.56rem] font-bold uppercase tracking-[0.13em]"
                      style={{
                        borderColor: `${seat.accent}33`,
                        background: `${seat.accent}12`,
                        color:
                          seat.accent === "#22d3ee" ? "#0e7490" : seat.accent,
                      }}
                    >
                      {draft.players[draft.currentPlayer].passesRemaining} pass
                      {draft.players[draft.currentPlayer].passesRemaining === 1
                        ? ""
                        : "es"}
                    </span>
                  </div>
                </div>
              </div>

              {character ? (
                <>
                  <CharacterCard
                    key={character.id}
                    character={character}
                    accent={universe.accent}
                    accent2={universe.accent2}
                  />

                  <div className="surface-bright relative overflow-hidden rounded-[1.75rem] p-5 sm:p-6">
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -right-14 -top-14 h-40 w-40 rounded-full blur-[52px]"
                      style={{ background: `${seat.accent}26` }}
                    />
                    <div className="relative flex flex-wrap items-center justify-between gap-3">
                      <p className="font-display text-[0.6rem] font-bold uppercase tracking-[0.28em] text-ink-on-bright/45">
                        {cpuThinking ? "CPU role assignment" : "Assign a role"}
                      </p>
                      {draft.lockedRole && (
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-600/25 bg-amber-50 px-2.5 py-1 text-[0.55rem] font-bold uppercase tracking-[0.16em] text-amber-950">
                          {draft.lockedRole} lock
                        </span>
                      )}
                    </div>

                    <div className="relative mt-4 flex flex-wrap gap-2">
                      {draft.players[draft.currentPlayer].slots
                        .filter((slot) => !slot.characterId)
                        .map((slot) => {
                          const enabled = assignable.includes(slot.id);

                          return (
                            <button
                              key={slot.id}
                              type="button"
                              data-role-choice={slot.id}
                              onClick={() => assign(slot.id)}
                              disabled={!enabled}
                              aria-label={`Place revealed character in ${slot.label}`}
                              className={`inline-flex min-h-11 items-center gap-1.5 rounded-xl border px-4 py-2.5 text-xs font-bold tracking-[0.08em] uppercase transition-all duration-200 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-cyan-300/70 ${
                                enabled
                                  ? "text-ink-on-bright hover:-translate-y-0.5"
                                  : "cursor-not-allowed border-ink-on-bright/10 bg-white/45 text-ink-on-bright/30"
                              }`}
                              style={
                                enabled
                                  ? {
                                      borderColor: `${universe.accent}8c`,
                                      background: `${universe.accent}17`,
                                      boxShadow: `0 14px 30px -22px ${universe.accent}`,
                                    }
                                  : undefined
                              }
                            >
                              {enabled && <CheckGlyph className="h-3.5 w-3.5" />}
                              {slot.label}
                            </button>
                          );
                        })}
                    </div>

                    <div className="relative mt-5 flex flex-wrap items-center gap-3 border-t border-ink-on-bright/10 pt-5">
                      <button
                        type="button"
                        onClick={pass}
                        disabled={
                          cpuThinking ||
                          draft.players[draft.currentPlayer].passesRemaining <= 0
                        }
                        className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-ink-on-bright px-6 text-xs font-bold tracking-[0.12em] text-white uppercase shadow-[0_18px_38px_-22px_rgba(18,23,51,0.9)] transition-all duration-300 hover:-translate-y-0.5 hover:brightness-125 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-cyan-300/70 disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:translate-y-0"
                      >
                        {cpuThinking ? "CPU is choosing" : "Pass and redraw"}
                      </button>

                      <span className="text-xs leading-relaxed text-ink-on-bright/50">
                        {draft.players[draft.currentPlayer].passesRemaining} pass
                        {draft.players[draft.currentPlayer].passesRemaining === 1
                          ? ""
                          : "es"}{" "}
                        remaining for{" "}
                        {draft.players[draft.currentPlayer].name}
                      </span>
                    </div>
                  </div>
                </>
              ) : !draftFinished ? (
                <div className="surface-bright relative overflow-hidden rounded-[1.75rem] p-6 sm:p-8">
                  <div className="pointer-events-none absolute inset-0 animate-shimmer bg-linear-to-r from-transparent via-white/45 to-transparent bg-[length:200%_100%]" />
                  <div className="relative flex items-center gap-4">
                    <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-white/70 bg-ink-on-bright text-white shadow-[0_18px_38px_-22px_rgba(18,23,51,0.9)]">
                      {cpuThinking ? (
                        <CpuGlyph className="h-8 w-8 animate-pulse text-amber-200" />
                      ) : (
                        <span className="font-display text-2xl font-extrabold">
                          ?
                        </span>
                      )}
                    </span>
                    <div>
                      <p className="font-display text-[0.6rem] font-bold uppercase tracking-[0.3em] text-amber-900">
                        {cpuThinking ? "CPU turn" : "Drawing now"}
                      </p>
                      <p className="mt-1 text-sm text-ink-on-bright/55">
                        {cpuThinking
                          ? "Ultimate CPU is thinking..."
                          : "Pulling the next card from the pool…"}
                      </p>
                    </div>
                  </div>
                </div>
              ) : null}
            </div>

            <TeamPanel
              player={draft.players.player2}
              seat={player2Seat}
              accent={SEAT_ACCENT.player2.accent}
              accent2={SEAT_ACCENT.player2.accent2}
              active={!draftFinished && draft.currentPlayer === "player2"}
              assignableSlotIds={assignable}
              onSelectSlot={assign}
              className={player2Order}
            />
          </div>
        )}
      </div>
    </div>
  );
}
