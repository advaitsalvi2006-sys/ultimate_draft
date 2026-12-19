"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useSyncExternalStore } from "react";

import { ArrowGlyph, CheckGlyph, TrophyGlyph } from "@/components/ui/glyphs";
import { Eyebrow, Pill } from "@/components/ui/primitives";
import { Button } from "@/components/ui/button";
import {
  BATTLE_SCORE_FORMULA,
  calculateBattleResult,
  type BattleCalculation,
  type BattleCharacterScore,
  type BattleComparison,
  type BattleResult,
  type BattleTeamResult,
} from "@/lib/battle-engine";
import { STAT_KEYS, STAT_LABELS } from "@/lib/characters/types";
import type { DraftPlayerId } from "@/lib/draft-engine";
import { restartDraft } from "@/lib/draft-engine";
import {
  getStoredDraftSnapshot,
  parseStoredDraft,
  subscribeDraftStorage,
  writeStoredDraft,
} from "@/lib/draft-storage";

const TEAM_ACCENT: Record<
  DraftPlayerId,
  { accent: string; accent2: string; label: string }
> = {
  player1: { accent: "#8b5cf6", accent2: "#a78bfa", label: "Player 1" },
  player2: { accent: "#22d3ee", accent2: "#67e8f9", label: "Player 2" },
};

function RoleBreakdown({ character }: { character: BattleCharacterScore }) {
  return (
    <details className="mt-3 border-t border-white/8 pt-3">
      <summary className="cursor-pointer text-[0.56rem] font-bold uppercase tracking-[0.18em] text-white/35 transition-colors hover:text-white/65">
        Stat and role weights
      </summary>
      <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2">
        {STAT_KEYS.map((statKey) => (
          <div
            key={statKey}
            className="flex items-center justify-between gap-2 text-[0.62rem]"
          >
            <dt className="text-white/40">{STAT_LABELS[statKey]}</dt>
            <dd className="font-mono text-white/65">
              {character.stats[statKey].toLocaleString()} × {character.weights[statKey]}%
            </dd>
          </div>
        ))}
      </dl>
    </details>
  );
}

function TeamScoreCard({
  team,
  result,
}: {
  team: BattleTeamResult;
  result: BattleResult;
}) {
  const style = TEAM_ACCENT[team.playerId];
  const isWinner = result.winnerId === team.playerId;
  const isDraw = result.outcome === "draw";
  const highestScore = Math.max(
    result.teams.player1.totalScore,
    result.teams.player2.totalScore,
    1,
  );
  const percentage = Math.round((team.totalScore / highestScore) * 100);

  return (
    <section
      className={`relative overflow-hidden rounded-[1.75rem] border p-6 sm:p-8 ${
        isWinner
          ? "border-emerald-300/40 bg-emerald-400/[0.08]"
          : isDraw
            ? "border-amber-300/35 bg-amber-300/[0.055]"
            : "border-white/10 bg-white/[0.025]"
      }`}
      style={
        isWinner
          ? { boxShadow: `0 32px 90px -48px ${style.accent}` }
          : undefined
      }
    >
      {isWinner && (
        <span
          className="pointer-events-none absolute inset-x-0 top-0 h-px"
          style={{
            background: `linear-gradient(90deg, transparent, ${style.accent2}, transparent)`,
          }}
        />
      )}

      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p
            className="font-display text-[0.6rem] font-bold uppercase tracking-[0.28em]"
            style={{ color: style.accent2 }}
          >
            {style.label}
          </p>
          <h2 className="mt-2 truncate font-display text-3xl font-extrabold uppercase tracking-[0.02em] text-white sm:text-4xl">
            {team.playerName}
          </h2>
        </div>

        {isWinner ? (
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-emerald-300/35 bg-emerald-300/10 px-3 py-1.5 text-[0.58rem] font-bold uppercase tracking-[0.18em] text-emerald-200">
            <CheckGlyph className="h-3.5 w-3.5" />
            Winner
          </span>
        ) : isDraw ? (
          <span className="inline-flex shrink-0 items-center rounded-full border border-amber-300/35 bg-amber-300/10 px-3 py-1.5 text-[0.58rem] font-bold uppercase tracking-[0.18em] text-amber-200">
            Draw
          </span>
        ) : (
          <span className="inline-flex shrink-0 items-center rounded-full border border-white/12 bg-white/[0.04] px-3 py-1.5 text-[0.58rem] font-bold uppercase tracking-[0.18em] text-white/35">
            Runner up
          </span>
        )}
      </div>

      <div className="mt-8 flex items-end justify-between gap-4">
        <div>
          <p className="font-display text-[0.6rem] font-bold uppercase tracking-[0.25em] text-white/35">
            Team score
          </p>
          <p
            className="mt-1 font-mono text-4xl font-black tracking-[-0.05em] sm:text-5xl"
            style={{ color: isWinner ? "#6ee7b7" : style.accent2 }}
          >
            {team.totalScore.toLocaleString()}
          </p>
        </div>
        <p className="pb-1 text-right text-xs leading-relaxed text-white/35">
          {team.characters.length} fighters
          <br />
          {Math.round(team.totalScore / team.characters.length).toLocaleString()} avg
        </p>
      </div>

      <div className="mt-5 h-2 overflow-hidden rounded-full bg-white/8">
        <div
          className="h-full rounded-full transition-[width] duration-700"
          style={{
            width: `${percentage}%`,
            background: `linear-gradient(90deg, ${style.accent}, ${style.accent2})`,
          }}
        />
      </div>
    </section>
  );
}

function ComparisonSide({
  character,
  align,
  winner,
}: {
  character: BattleCharacterScore;
  align: "left" | "right";
  winner: boolean;
}) {
  const style =
    align === "left" ? TEAM_ACCENT.player1 : TEAM_ACCENT.player2;

  return (
    <div
      className={`rounded-2xl border p-4 sm:p-5 ${
        winner
          ? "border-emerald-300/30 bg-emerald-300/[0.06]"
          : "border-white/8 bg-white/[0.025]"
      } ${align === "right" ? "text-right" : "text-left"}`}
    >
      <p className="font-display text-[0.58rem] font-bold uppercase tracking-[0.2em] text-white/35">
        {character.label}
      </p>
      <p className="mt-1.5 font-display text-xl font-extrabold uppercase tracking-[0.03em] text-white sm:text-2xl">
        {character.characterName}
      </p>
      <p
        className="mt-3 font-mono text-2xl font-black"
        style={{ color: winner ? "#6ee7b7" : style.accent2 }}
      >
        {character.score.toLocaleString()}
      </p>
      <p className="mt-1 text-[0.6rem] font-bold uppercase tracking-[0.16em] text-white/30">
        Character score
      </p>
      <RoleBreakdown character={character} />
    </div>
  );
}

function ComparisonRow({ comparison }: { comparison: BattleComparison }) {
  const player1Won = comparison.player1.score > comparison.player2.score;
  const player2Won = comparison.player2.score > comparison.player1.score;

  return (
    <div className="grid gap-3 border-t border-white/8 py-5 first:border-t-0 first:pt-0 md:grid-cols-[1fr_120px_1fr] md:items-stretch">
      <ComparisonSide
        character={comparison.player1}
        align="left"
        winner={player1Won}
      />

      <div className="flex items-center justify-center">
        <span className="rounded-full border border-white/10 bg-white/[0.035] px-3 py-1.5 font-display text-[0.58rem] font-bold uppercase tracking-[0.16em] text-white/40">
          {comparison.role}
        </span>
      </div>

      <ComparisonSide
        character={comparison.player2}
        align="right"
        winner={player2Won}
      />
    </div>
  );
}

function ResultAnnouncement({ result }: { result: BattleResult }) {
  const isDraw = result.outcome === "draw";
  const player1 = result.teams.player1.playerName;
  const player2 = result.teams.player2.playerName;

  return (
    <section className="relative overflow-hidden rounded-[2rem] border border-white/12 bg-linear-to-br from-white/[0.075] via-white/[0.025] to-transparent px-6 py-9 text-center sm:px-10 sm:py-12">
      <div className="pointer-events-none absolute inset-0 grid-lines opacity-40" />
      <div className="pointer-events-none absolute left-1/2 top-0 h-48 w-48 -translate-x-1/2 -translate-y-1/2 rounded-full bg-cyan-400/15 blur-[80px]" />

      <div className="relative">
        <div
          className={`mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border ${
            isDraw
              ? "border-amber-300/35 bg-amber-300/10 text-amber-200"
              : "border-emerald-300/35 bg-emerald-300/10 text-emerald-200"
          }`}
        >
          <TrophyGlyph className="h-8 w-8" />
        </div>

        <p
          className={`mt-6 font-display text-[0.68rem] font-bold uppercase tracking-[0.42em] ${
            isDraw ? "text-amber-200" : "text-emerald-200"
          }`}
        >
          {isDraw ? "Draw" : "Winner"}
        </p>

        <h1 className="mt-2 font-display text-[clamp(3rem,9vw,6.8rem)] font-extrabold uppercase leading-[0.86] tracking-[0.01em] text-white">
          {isDraw ? (
            <span className="gradient-text">Level match</span>
          ) : (
            <span className="gradient-text">{result.winnerName}</span>
          )}
        </h1>

        <p className="mx-auto mt-5 max-w-2xl text-sm leading-relaxed text-white/55 sm:text-base">
          {isDraw ? (
            <>
              {player1} and {player2} finish with exactly the same team score.
            </>
          ) : (
            <>
              {result.winnerName} takes the match by {result.scoreDifference.toLocaleString()}{" "}
              points. {result.loserName} finishes second.
            </>
          )}
        </p>

        <div className="mt-6 flex flex-wrap justify-center gap-2.5">
          <Pill tone={isDraw ? "amber" : "live"}>
            {isDraw ? "Scores tied" : `${result.scoreDifference.toLocaleString()} point lead`}
          </Pill>
          <Pill tone="cyan">{result.teamSize} fighters per team</Pill>
          <Pill tone="neutral">Calculation complete</Pill>
        </div>
      </div>
    </section>
  );
}

export function BattleResultsShell() {
  const router = useRouter();
  const ready = useSyncExternalStore(
    subscribeDraftStorage,
    () => true,
    () => false,
  );
  const rawDraft = useSyncExternalStore(
    subscribeDraftStorage,
    getStoredDraftSnapshot,
    () => null,
  );
  const storedDraft = useMemo(() => parseStoredDraft(rawDraft), [rawDraft]);
  const calculation = useMemo<BattleCalculation | null>(() => {
    if (!storedDraft) return null;

    if (storedDraft.result) {
      return { ok: true, result: storedDraft.result };
    }

    return calculateBattleResult(storedDraft.state);
  }, [storedDraft]);

  useEffect(() => {
    if (!storedDraft || storedDraft.result || !calculation?.ok) return;

    writeStoredDraft({
      ...storedDraft,
      result: calculation.result,
    });
  }, [calculation, storedDraft]);

  const playAgain = () => {
    if (!storedDraft) return;

    writeStoredDraft({
      signature: storedDraft.signature,
      state: restartDraft(storedDraft.state),
      result: null,
    });

    router.push("/arena");
  };

  if (!ready) {
    return (
      <div className="relative flex min-h-[70vh] items-center justify-center px-5 pt-28">
        <div className="rounded-[1.75rem] border border-white/10 bg-white/[0.025] px-10 py-8 text-center">
          <p className="font-display text-sm font-extrabold uppercase tracking-[0.24em] text-white/40">
            Loading battle results…
          </p>
        </div>
      </div>
    );
  }

  if (!storedDraft) {
    return (
      <div className="relative min-h-[70vh] px-5 pb-24 pt-28 sm:px-8">
        <div className="mx-auto max-w-3xl rounded-[2rem] border border-white/10 bg-white/[0.025] p-8 text-center sm:p-12">
          <Eyebrow>No active match</Eyebrow>
          <h1 className="mt-6 font-display text-4xl font-extrabold uppercase text-white sm:text-5xl">
            No battle found
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-white/50">
            Complete a draft before opening the battle results. The finished match
            must still be saved in this browser.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              href="/arena"
              className="button-primary inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-7 text-sm font-bold uppercase tracking-[0.08em] transition-all duration-300 hover:-translate-y-0.5 hover:brightness-110"
            >
              Open the arena
              <ArrowGlyph className="h-4 w-4" />
            </Link>
            <Link
              href="/"
              className="button-secondary inline-flex min-h-12 items-center justify-center rounded-full px-7 text-sm font-bold uppercase tracking-[0.08em] transition-all duration-300 hover:-translate-y-0.5 hover:brightness-[1.03]"
            >
              Return home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const filledPlayer1 = storedDraft.state.players.player1.slots.filter(
    (slot) => slot.characterId,
  ).length;
  const filledPlayer2 = storedDraft.state.players.player2.slots.filter(
    (slot) => slot.characterId,
  ).length;
  const teamSize = storedDraft.state.players.player1.slots.length;
  const draftComplete =
    filledPlayer1 === teamSize &&
    filledPlayer2 === teamSize &&
    storedDraft.state.phase === "complete";

  if (!calculation) {
    return (
      <div className="relative flex min-h-[70vh] items-center justify-center px-5 pt-28">
        <div className="rounded-[1.75rem] border border-cyan-300/20 bg-cyan-300/[0.05] px-10 py-8 text-center">
          <p className="font-display text-sm font-extrabold uppercase tracking-[0.24em] text-cyan-100/70">
            Calculating battle scores…
          </p>
          <p className="mt-2 text-sm text-white/35">
            No winner is declared until every role has been scored.
          </p>
        </div>
      </div>
    );
  }

  if (!calculation.ok) {
    return (
      <div className="relative min-h-[70vh] px-5 pb-24 pt-28 sm:px-8">
        <div className="mx-auto max-w-3xl rounded-[2rem] border border-rose-300/25 bg-rose-300/[0.055] p-8 text-center sm:p-12">
          <Eyebrow>Battle locked</Eyebrow>
          <h1 className="mt-6 font-display text-4xl font-extrabold uppercase text-white sm:text-5xl">
            The battle cannot start
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-white/55">
            {calculation.error}
          </p>
          <p className="mt-4 text-xs font-bold uppercase tracking-[0.16em] text-rose-200/70">
            {filledPlayer1}/{teamSize} · {filledPlayer2}/{teamSize} roles filled
          </p>
          <Link
            href="/arena"
            className="button-secondary mt-8 inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-7 text-sm font-bold uppercase tracking-[0.08em] transition-all duration-300 hover:-translate-y-0.5 hover:brightness-[1.03]"
          >
            Return to the arena
            <ArrowGlyph className="h-4 w-4" />
          </Link>
        </div>
      </div>
    );
  }

  if (!draftComplete) {
    return (
      <div className="relative min-h-[70vh] px-5 pb-24 pt-28 sm:px-8">
        <div className="mx-auto max-w-3xl rounded-[2rem] border border-amber-300/25 bg-amber-300/[0.055] p-8 text-center sm:p-12">
          <Eyebrow>Draft in progress</Eyebrow>
          <h1 className="mt-6 font-display text-4xl font-extrabold uppercase text-white sm:text-5xl">
            Battle not ready
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-white/55">
            Both rosters must be complete before the battle can begin.
          </p>
          <Link
            href="/arena"
            className="button-secondary mt-8 inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-7 text-sm font-bold uppercase tracking-[0.08em] transition-all duration-300 hover:-translate-y-0.5 hover:brightness-[1.03]"
          >
            Finish the draft
            <ArrowGlyph className="h-4 w-4" />
          </Link>
        </div>
      </div>
    );
  }

  const result = calculation.result;

  return (
    <div className="relative pb-24 pt-28 sm:pt-32">
      <div className="pointer-events-none absolute inset-0 -z-10 grid-lines [mask-image:radial-gradient(ellipse_at_top,black_10%,transparent_70%)]" />
      <div className="pointer-events-none absolute inset-0 -z-10 starfield opacity-50" />
      <div className="pointer-events-none absolute left-1/2 top-0 -z-10 h-[32rem] w-[32rem] -translate-x-1/2 rounded-full bg-cyan-500/10 blur-[140px]" />

      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/arena"
            className="inline-flex items-center gap-2 text-sm font-semibold text-white/45 transition-colors hover:text-white"
          >
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/12 transition-colors hover:border-white/30">
              <ArrowGlyph className="h-4 w-4 rotate-180" />
            </span>
            Back to the arena
          </Link>
          <Pill tone="live">Battle calculation complete</Pill>
        </div>

        <div className="mt-10">
          <ResultAnnouncement result={result} />
        </div>

        <div className="mt-6 grid gap-5 lg:grid-cols-2">
          <TeamScoreCard team={result.teams.player1} result={result} />
          <TeamScoreCard team={result.teams.player2} result={result} />
        </div>

        <section className="mt-6 rounded-[1.75rem] border border-white/10 bg-white/[0.025] p-5 sm:p-7">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-display text-[0.6rem] font-bold uppercase tracking-[0.28em] text-cyan-300/80">
                Head-to-head breakdown
              </p>
              <h2 className="mt-2 font-display text-3xl font-extrabold uppercase tracking-[0.02em] text-white">
                Team comparison
              </h2>
            </div>
            <p className="text-sm text-white/40">
              {result.scoreDifference.toLocaleString()} point difference
            </p>
          </div>

          <div className="mt-7">
            {result.comparisons.map((comparison, index) => (
              <ComparisonRow
                key={`${comparison.role}-${index}`}
                comparison={comparison}
              />
            ))}
          </div>
        </section>

        <section className="mt-6 grid gap-5 lg:grid-cols-[1.25fr_0.75fr]">
          <div className="rounded-[1.75rem] border border-white/10 bg-white/[0.025] p-6 sm:p-7">
            <p className="font-display text-[0.6rem] font-bold uppercase tracking-[0.28em] text-violet-300/80">
              Transparent scoring
            </p>
            <h2 className="mt-2 font-display text-2xl font-extrabold uppercase text-white">
              How the winner was calculated
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-white/50">
              {BATTLE_SCORE_FORMULA}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-white/50">
              Every role has a fixed weight profile totaling 100%. All eight stats
              contribute, the assigned role changes their influence, and equal team
              totals always produce a draw.
            </p>
          </div>

          <div className="rounded-[1.75rem] border border-white/10 bg-white/[0.025] p-6 sm:p-7">
            <p className="font-display text-[0.6rem] font-bold uppercase tracking-[0.28em] text-amber-200/80">
              Match verdict
            </p>
            <h2 className="mt-2 font-display text-2xl font-extrabold uppercase text-white">
              {result.outcome === "draw" ? "No winner" : `${result.winnerName} wins`}
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-white/50">
              {result.teams.player1.playerName}: {result.teams.player1.totalScore.toLocaleString()} ·{" "}
              {result.teams.player2.playerName}: {result.teams.player2.totalScore.toLocaleString()}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-white/50">
              {result.outcome === "draw"
                ? "Both players are declared joint winners."
                : `${result.loserName} takes second place by ${result.scoreDifference.toLocaleString()} points.`}
            </p>
          </div>
        </section>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Button type="button" onClick={playAgain}>
            Play again
            <ArrowGlyph className="h-4 w-4" />
          </Button>
          <Link
            href="/"
            className="button-secondary inline-flex min-h-12 items-center justify-center rounded-full px-7 text-sm font-bold tracking-[0.08em] uppercase transition-all duration-300 hover:-translate-y-0.5 hover:brightness-[1.03]"
          >
            Return to homepage
          </Link>
        </div>
      </div>
    </div>
  );
}
