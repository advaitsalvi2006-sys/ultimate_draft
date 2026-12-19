"use client";

import Link from "next/link";
import { useMemo } from "react";

import { useDraftArena } from "@/components/draft/draft-arena-context";
import { CharacterCard } from "@/components/arena/character-card";
import { TeamPanel } from "@/components/arena/team-panel";
import { ArrowGlyph, CheckGlyph, CpuGlyph, TrophyGlyph } from "@/components/ui/glyphs";
import { Eyebrow, Pill } from "@/components/ui/primitives";
import { FRANCHISE_MAP } from "@/lib/catalog/franchises";
import { CHARACTER_CATEGORIES, CPU_DIFFICULTIES } from "@/lib/draft-config";
import type { DraftPlayerId } from "@/lib/draft-engine";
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

      <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-white/8">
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
            href="/draft"
            className="inline-flex items-center gap-2 text-sm font-semibold text-white/45 transition-colors hover:text-white"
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
                className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.04] px-3.5 py-1.5 text-[0.62rem] font-bold uppercase tracking-[0.18em] text-white/60 transition-colors hover:border-cyan-300/40 hover:text-white"
              >
                Restart draft
              </button>
            )}
          </div>
        </div>

        <div className="mt-10 flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-3xl">
            <Eyebrow>Live · Draft arena</Eyebrow>
            <h1 className="mt-6 font-display text-[clamp(2.6rem,7vw,4.6rem)] font-extrabold uppercase leading-[0.9]">
              <span className="block text-white">The board is</span>
              <span className="gradient-text block">live</span>
            </h1>
            <p className="mt-6 text-balance-tight text-base leading-relaxed text-white/55 sm:text-lg">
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

        <div className="mt-10">
          <ProgressBar
            filled={filled}
            total={slots}
            accent={seat.accent}
            accent2={seat.accent2}
          />
        </div>

        {error && (
          <div className="mt-6 rounded-2xl border border-rose-400/25 bg-rose-500/[0.07] px-5 py-4">
            <p className="text-sm font-semibold text-rose-200">{error}</p>
          </div>
        )}

        {!ready ? (
          <div className="mt-10 rounded-[1.75rem] border border-white/10 bg-white/[0.02] p-10 text-center">
            <p className="font-display text-sm font-extrabold uppercase tracking-[0.24em] text-white/40">
              Loading the board…
            </p>
          </div>
        ) : !draft ? (
          <div className="mt-10 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
            <div className="rounded-[1.75rem] border border-white/10 bg-white/[0.025] p-7 sm:p-9">
              <Pill tone={setupBlocked ? "amber" : "cyan"}>
                {setupBlocked ? "Blocked" : "Ready"}
              </Pill>
              <h2 className="mt-5 font-display text-3xl font-extrabold uppercase tracking-[0.02em] text-white">
                {config.players.one} vs {config.players.two ?? "Player 2"}
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-white/55">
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
                <div className="mt-6 rounded-2xl border border-amber-300/25 bg-amber-300/[0.06] p-5">
                  <p className="font-display text-[0.6rem] font-bold uppercase tracking-[0.24em] text-amber-200/90">
                    Setup needs attention
                  </p>
                  <ul className="mt-3 space-y-2 text-sm text-white/60">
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
                    className="mt-5 inline-flex items-center gap-2 rounded-full border border-white/14 bg-white/[0.05] px-5 py-2.5 text-xs font-bold uppercase tracking-[0.12em] text-white transition-colors hover:border-cyan-300/40"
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
                className="group relative mt-7 inline-flex min-h-13 w-full items-center justify-center gap-2.5 overflow-hidden rounded-full bg-linear-to-r from-violet-500 via-indigo-500 to-cyan-400 px-8 text-sm font-bold tracking-[0.1em] text-white uppercase shadow-[0_16px_42px_-16px_rgba(139,92,246,0.85)] transition-all duration-300 hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:translate-y-0 sm:w-auto"
              >
                <span className="pointer-events-none absolute inset-0 -translate-x-full bg-linear-to-r from-transparent via-white/28 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
                <span className="relative z-10">Start the draft</span>
                <ArrowGlyph className="relative z-10 h-4 w-4" />
              </button>
            </div>

            <div className="rounded-[1.75rem] border border-white/10 bg-white/[0.025] p-7 sm:p-9">
              <p className="font-display text-[0.6rem] font-bold uppercase tracking-[0.28em] text-white/35">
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
                    <span className="font-display text-xs font-extrabold tracking-[0.12em] text-cyan-300/80">
                      0{index + 1}
                    </span>
                    <span className="text-sm leading-relaxed text-white/55">
                      {line}
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        ) : (
          <div className="mt-10 grid gap-6 lg:grid-cols-[1fr_1.25fr_1fr] lg:items-start">
            <TeamPanel
              player={draft.players.player1}
              seat={player1Seat}
              accent={SEAT_ACCENT.player1.accent}
              accent2={SEAT_ACCENT.player1.accent2}
              active={draft.currentPlayer === "player1"}
              assignableSlotIds={assignable}
              onSelectSlot={assign}
            />

            <div className="space-y-5 lg:sticky lg:top-28">
              {draft.phase === "complete" && (
                <div className="rounded-2xl border border-emerald-400/25 bg-emerald-500/[0.08] px-5 py-5">
                  <div className="flex items-start gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-emerald-300/30 bg-emerald-300/10 text-emerald-200">
                      <TrophyGlyph className="h-5 w-5" />
                    </span>
                    <div>
                      <p className="font-display text-[0.6rem] font-bold uppercase tracking-[0.24em] text-emerald-200">
                        Draft complete
                      </p>
                      <p className="mt-1.5 text-sm text-white/65">
                        Both rosters are locked. Start the battle to score every
                        role and declare the winner.
                      </p>
                    </div>
                  </div>
                  <Link
                    href="/results"
                    className="mt-4 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-linear-to-r from-emerald-500 via-cyan-500 to-violet-500 px-6 text-xs font-bold tracking-[0.12em] text-white uppercase shadow-[0_16px_38px_-18px_rgba(52,211,153,0.8)] transition-all duration-300 hover:-translate-y-0.5 sm:w-auto"
                  >
                    Start the battle
                    <ArrowGlyph className="h-4 w-4" />
                  </Link>
                </div>
              )}

              {draft.phase === "pool-empty" && (
                <div className="rounded-2xl border border-amber-300/25 bg-amber-300/[0.07] px-5 py-4">
                  <p className="font-display text-[0.6rem] font-bold uppercase tracking-[0.24em] text-amber-200">
                    Pool exhausted
                  </p>
                  <p className="mt-1.5 text-sm text-white/65">
                    The {scopeName} pool ran out with {slots - filled} slot
                    {slots - filled === 1 ? "" : "s"} still open. Restart the
                    draft for a fresh roster.
                  </p>
                </div>
              )}

              <div
                className="rounded-2xl border border-white/10 bg-white/[0.03] px-5 py-4"
                style={{ borderColor: `${seat.accent}44` }}
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-display text-[0.58rem] font-bold uppercase tracking-[0.28em] text-white/35">
                      On turn
                    </p>
                    <p
                      className="mt-1 font-display text-xl font-extrabold uppercase tracking-[0.04em]"
                      style={{ color: seat.accent2 }}
                    >
                      {draft.players[draft.currentPlayer].name}
                    </p>
                    {cpuThinking && (
                      <p className="mt-1.5 text-xs font-semibold text-amber-200/90">
                        Ultimate CPU is thinking...
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <Pill tone="neutral">
                      {remainingPoolSize(draft)} in pool
                    </Pill>
                    <Pill tone="amber">
                      {draft.players[draft.currentPlayer].passesRemaining} pass
                      {draft.players[draft.currentPlayer].passesRemaining === 1
                        ? ""
                        : "es"}
                    </Pill>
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

                  <div className="rounded-[1.75rem] border border-white/10 bg-white/[0.025] p-5 sm:p-6">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <p className="font-display text-[0.6rem] font-bold uppercase tracking-[0.28em] text-white/40">
                        {cpuThinking ? "CPU role assignment" : "Assign a role"}
                      </p>
                      {draft.lockedRole && (
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/30 bg-amber-300/10 px-2.5 py-1 text-[0.55rem] font-bold uppercase tracking-[0.16em] text-amber-200">
                          {draft.lockedRole} lock
                        </span>
                      )}
                    </div>

                    <div className="mt-4 flex flex-wrap gap-2">
                      {draft.players[draft.currentPlayer].slots
                        .filter((slot) => !slot.characterId)
                        .map((slot) => {
                          const enabled = assignable.includes(slot.id);

                          return (
                            <button
                              key={slot.id}
                              type="button"
                              onClick={() => assign(slot.id)}
                              disabled={!enabled}
                              className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold tracking-[0.08em] uppercase transition-all duration-200 ${
                                enabled
                                  ? "text-white hover:-translate-y-0.5"
                                  : "cursor-not-allowed border-white/8 bg-white/[0.015] text-white/25"
                              }`}
                              style={
                                enabled
                                  ? {
                                      borderColor: `${universe.accent}99`,
                                      background: `${universe.accent}26`,
                                      boxShadow: `0 10px 26px -18px ${universe.accent}`,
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

                    <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-white/8 pt-5">
                      <button
                        type="button"
                        onClick={pass}
                        disabled={
                          cpuThinking ||
                          draft.players[draft.currentPlayer].passesRemaining <= 0
                        }
                        className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-white/14 bg-white/[0.045] px-6 text-xs font-bold tracking-[0.12em] text-white uppercase transition-all duration-300 hover:-translate-y-0.5 hover:border-cyan-300/40 hover:bg-white/[0.09] disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:translate-y-0"
                      >
                        {cpuThinking ? "CPU is choosing" : "Pass and redraw"}
                      </button>

                      <span className="text-xs text-white/35">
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
              ) : (
                <div className="relative overflow-hidden rounded-[1.75rem] border border-white/10 bg-linear-to-br from-white/[0.06] to-white/[0.01] p-8">
                  <div className="pointer-events-none absolute inset-0 animate-shimmer bg-linear-to-r from-transparent via-white/10 to-transparent bg-[length:200%_100%]" />
                  <div className="relative flex items-center gap-4">
                    <span className="flex h-16 w-16 items-center justify-center rounded-2xl border border-white/12 bg-white/[0.05]">
                      {cpuThinking ? (
                        <CpuGlyph className="h-8 w-8 animate-pulse text-amber-200" />
                      ) : (
                        <span className="font-display text-2xl font-extrabold text-white/80">
                          ?
                        </span>
                      )}
                    </span>
                    <div>
                      <p className="font-display text-[0.6rem] font-bold uppercase tracking-[0.3em] text-amber-200/90">
                        {cpuThinking ? "CPU turn" : "Drawing now"}
                      </p>
                      <p className="mt-1 text-sm text-white/50">
                        {cpuThinking
                          ? "Ultimate CPU is thinking..."
                          : "Pulling the next card from the pool…"}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <TeamPanel
              player={draft.players.player2}
              seat={player2Seat}
              accent={SEAT_ACCENT.player2.accent}
              accent2={SEAT_ACCENT.player2.accent2}
              active={draft.currentPlayer === "player2"}
              assignableSlotIds={assignable}
              onSelectSlot={assign}
            />
          </div>
        )}
      </div>
    </div>
  );
}
