"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  type CSSProperties,
  type ReactNode,
  useEffect,
  useMemo,
  useSyncExternalStore,
} from "react";

import { Button } from "@/components/ui/button";
import {
  ArrowGlyph,
  BoltGlyph,
  BubblesGlyph,
  CheckGlyph,
  ClapperGlyph,
  LayersGlyph,
  PadGlyph,
  ShieldGlyph,
  SparkGlyph,
  TrophyGlyph,
} from "@/components/ui/glyphs";
import { Eyebrow } from "@/components/ui/primitives";
import {
  BATTLE_SCORE_FORMULA,
  calculateBattleResult,
  type BattleCalculation,
  type BattleCharacterScore,
  type BattleComparison,
  type BattleResult,
  type BattleTeamResult,
} from "@/lib/battle-engine";
import { getCharacter } from "@/lib/characters";
import {
  overallRating,
  STAT_KEYS,
  STAT_LABELS,
} from "@/lib/characters/types";
import { DRAFT_MODE_MAP } from "@/lib/draft-modes";
import type { DraftPlayerId } from "@/lib/draft-engine";
import { restartDraft } from "@/lib/draft-engine";
import {
  getStoredDraftSnapshot,
  parseStoredDraft,
  subscribeDraftStorage,
  writeStoredDraft,
} from "@/lib/draft-storage";
import { UNIVERSE_MAP } from "@/lib/universes";

const GLYPHS = {
  shield: ShieldGlyph,
  bolt: BoltGlyph,
  spark: SparkGlyph,
  bubbles: BubblesGlyph,
  clapper: ClapperGlyph,
  pad: PadGlyph,
  layers: LayersGlyph,
} as const;

const TEAM_ACCENT: Record<
  DraftPlayerId,
  { accent: string; accent2: string; label: string }
> = {
  player1: { accent: "#7c4dff", accent2: "#1bd8e8", label: "Player 1" },
  player2: { accent: "#f59e0b", accent2: "#22d3ee", label: "Player 2" },
};

function initialsFor(name: string): string {
  const parts = name.split(/[\s-]+/).filter(Boolean);

  if (parts.length === 0) return "??";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();

  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function hashString(value: string): number {
  let hash = 0;

  for (let index = 0; index < value.length; index += 1) {
    hash = (hash * 31 + value.charCodeAt(index)) >>> 0;
  }

  return hash;
}

function getPatternStyle(seed: number): CSSProperties {
  if (seed % 3 === 0) {
    return {
      backgroundImage:
        "repeating-radial-gradient(circle at 86% 38%, transparent 0 15px, rgba(255,255,255,0.16) 15px 16px)",
    };
  }

  if (seed % 3 === 1) {
    return {
      backgroundImage:
        "repeating-linear-gradient(115deg, transparent 0 18px, rgba(255,255,255,0.15) 18px 25px)",
    };
  }

  return {
    backgroundImage:
      "radial-gradient(rgba(255,255,255,0.24) 1.5px, transparent 1.9px)",
    backgroundSize: "15px 15px",
  };
}

function readableAccent(accent: string): string {
  const map: Record<string, string> = {
    "#22d3ee": "#0e7490",
    "#67e8f9": "#0e7490",
    "#facc15": "#a16207",
    "#f59e0b": "#b45309",
    "#10b981": "#047857",
    "#e11d48": "#be123c",
    "#8b5cf6": "#6d28d9",
    "#2563eb": "#1d4ed8",
    "#ec4899": "#be185d",
  };

  return map[accent] ?? accent;
}

function teamSeatLabel(playerId: DraftPlayerId, isCpu: boolean): string {
  if (!isCpu) return TEAM_ACCENT[playerId].label;
  return playerId === "player1" ? "You" : "CPU";
}

function roleRecord(result: BattleResult, playerId: DraftPlayerId) {
  let wins = 0;
  let losses = 0;
  let ties = 0;

  for (const comparison of result.comparisons) {
    if (comparison.player1.score === comparison.player2.score) {
      ties += 1;
    } else if (
      (comparison.player1.score > comparison.player2.score) ===
      (playerId === "player1")
    ) {
      wins += 1;
    } else {
      losses += 1;
    }
  }

  return { wins, losses, ties };
}

function comparisonMargin(comparison: BattleComparison): number {
  return Math.abs(comparison.player1.score - comparison.player2.score);
}

function CharacterVisual({
  character,
  className = "",
}: {
  character: BattleCharacterScore;
  className?: string;
}) {
  const catalogCharacter = getCharacter(character.characterId);
  const universe = catalogCharacter
    ? UNIVERSE_MAP[catalogCharacter.universe]
    : null;
  const Glyph = universe ? GLYPHS[universe.glyph] : TrophyGlyph;
  const accent = universe?.accent ?? TEAM_ACCENT.player1.accent;
  const accent2 = universe?.accent2 ?? TEAM_ACCENT.player1.accent2;
  const pattern = getPatternStyle(hashString(character.characterId));

  return (
    <div
      aria-hidden="true"
      className={`relative isolate overflow-hidden rounded-xl border border-white/25 ${className}`}
      style={{
        backgroundImage: `radial-gradient(circle at 18% 18%, ${accent}dd 0%, transparent 48%), radial-gradient(circle at 88% 84%, ${accent2}b8 0%, transparent 52%), linear-gradient(145deg, #0a1230 0%, #15214e 54%, #09162f 100%)`,
      }}
    >
      <span className="absolute inset-0" style={pattern} />
      <span className="absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-[#060c24]/80 to-transparent" />
      <span className="absolute -bottom-2 right-0 select-none font-display text-[2.9rem] font-black uppercase leading-none tracking-[-0.08em] text-white/15">
        {initialsFor(character.characterName)}
      </span>
      <span
        className="absolute right-1.5 top-1.5 flex h-7 w-7 items-center justify-center rounded-lg border border-white/35 text-white shadow-[0_8px_18px_-10px_rgba(0,0,0,0.8)]"
        style={{
          background: `linear-gradient(135deg, ${accent}, ${accent2})`,
        }}
      >
        <Glyph className="h-4 w-4" />
      </span>
    </div>
  );
}

function RosterCharacterCard({
  character,
  maxScore,
  teamAccent,
}: {
  character: BattleCharacterScore;
  maxScore: number;
  teamAccent: string;
}) {
  const catalogCharacter = getCharacter(character.characterId);
  const universe = catalogCharacter
    ? UNIVERSE_MAP[catalogCharacter.universe]
    : null;
  const scoreWidth = maxScore > 0 ? Math.max(4, (character.score / maxScore) * 100) : 4;
  const accentText = readableAccent(teamAccent);

  return (
    <article
      aria-label={`${character.characterName}, ${character.label}, score ${character.score}`}
      className="group relative overflow-hidden rounded-2xl border border-ink-on-bright/10 bg-white/80 p-2.5 shadow-[0_16px_38px_-30px_rgba(18,23,51,0.65)] transition-transform duration-300 hover:-translate-y-0.5"
    >
      <CharacterVisual character={character} className="h-28" />

      <div className="px-1 pb-1 pt-3">
        <div className="flex items-center justify-between gap-2">
          <span
            className="inline-flex items-center rounded-full border px-2 py-0.5 font-display text-[0.52rem] font-bold uppercase tracking-[0.13em]"
            style={{
              borderColor: `${teamAccent}40`,
              background: `${teamAccent}12`,
              color: accentText,
            }}
          >
            {character.label}
          </span>
          <span
            className="font-mono text-sm font-black leading-none"
            style={{ color: accentText }}
          >
            {character.score.toLocaleString()}
          </span>
        </div>

        <h3
          className="mt-2 break-words font-display text-lg font-extrabold uppercase leading-[1.05] tracking-[0.02em] text-ink-on-bright"
          title={character.characterName}
        >
          {character.characterName}
        </h3>
        <p className="mt-1 break-words text-[0.66rem] leading-snug text-ink-on-bright/50">
          {universe?.name ?? "Unknown universe"}
          {catalogCharacter?.form ? ` · ${catalogCharacter.form}` : ""}
        </p>

        <div className="mt-2 h-1 overflow-hidden rounded-full bg-ink-on-bright/10">
          <div
            className="h-full rounded-full"
            style={{
              width: `${scoreWidth}%`,
              background: `linear-gradient(90deg, ${teamAccent}, ${TEAM_ACCENT.player2.accent2})`,
            }}
          />
        </div>

        <div className="mt-2 flex items-center justify-between gap-2">
          {catalogCharacter ? (
            <span
              className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[0.5rem] font-bold uppercase tracking-[0.12em] ${
                catalogCharacter.category === "hero"
                  ? "border-cyan-700/20 bg-cyan-50 text-cyan-950"
                  : "border-rose-600/20 bg-rose-50 text-rose-950"
              }`}
            >
              {catalogCharacter.category === "hero" ? "Hero" : "Villain"}
            </span>
          ) : (
            <span />
          )}
          <span className="font-display text-[0.52rem] font-bold uppercase tracking-[0.12em] text-ink-on-bright/40">
            OVR {overallRating(character.stats).toLocaleString()}
          </span>
        </div>
      </div>
    </article>
  );
}

function TeamScoreCard({
  team,
  result,
  isCpu,
  maxCharacterScore,
}: {
  team: BattleTeamResult;
  result: BattleResult;
  isCpu: boolean;
  maxCharacterScore: number;
}) {
  const style = TEAM_ACCENT[team.playerId];
  const accentText = readableAccent(style.accent);
  const isWinner = result.winnerId === team.playerId;
  const isDraw = result.outcome === "draw";
  const record = roleRecord(result, team.playerId);
  const highestTeamScore = Math.max(
    result.teams.player1.totalScore,
    result.teams.player2.totalScore,
    1,
  );
  const percentage = Math.round((team.totalScore / highestTeamScore) * 100);
  const average = Math.round(team.totalScore / Math.max(1, team.characters.length));

  return (
    <section
      aria-labelledby={`team-${team.playerId}-title`}
      className="surface-bright relative overflow-hidden rounded-[2rem] p-5 sm:p-6"
      style={{
        borderColor: isWinner
          ? "rgba(16,185,129,0.48)"
          : isDraw
            ? "rgba(245,158,11,0.42)"
            : `${style.accent}42`,
        boxShadow: isWinner
          ? `0 34px 90px -46px rgba(3,8,31,0.92), 0 24px 64px -44px ${style.accent}`
          : undefined,
      }}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-1.5"
        style={{
          background: isWinner
            ? "linear-gradient(90deg, #f59e0b, #34d399, #22d3ee)"
            : `linear-gradient(90deg, ${style.accent}, ${style.accent2}, transparent)`,
        }}
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 -top-20 h-52 w-52 rounded-full blur-[66px]"
        style={{ background: `${style.accent}2e` }}
      />

      <div className="relative flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="flex items-center gap-1.5 font-display text-[0.58rem] font-bold uppercase tracking-[0.24em] text-ink-on-bright/45">
            <span
              aria-hidden="true"
              className="h-2 w-2 rounded-full"
              style={{ background: style.accent }}
            />
            {teamSeatLabel(team.playerId, isCpu)}
          </p>
          <h2
            id={`team-${team.playerId}-title`}
            className="mt-1.5 break-words font-display text-3xl font-extrabold uppercase leading-none tracking-[0.02em] text-ink-on-bright"
          >
            {team.playerName}
          </h2>
        </div>

        {isWinner ? (
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-emerald-700/20 bg-emerald-50 px-3 py-1.5 text-[0.56rem] font-bold uppercase tracking-[0.16em] text-emerald-950">
            <TrophyGlyph className="h-3.5 w-3.5" />
            Champion
          </span>
        ) : isDraw ? (
          <span className="inline-flex shrink-0 items-center rounded-full border border-amber-700/20 bg-amber-50 px-3 py-1.5 text-[0.56rem] font-bold uppercase tracking-[0.16em] text-amber-950">
            Draw
          </span>
        ) : (
          <span className="inline-flex shrink-0 items-center rounded-full border border-ink-on-bright/12 bg-white/60 px-3 py-1.5 text-[0.56rem] font-bold uppercase tracking-[0.16em] text-ink-on-bright/45">
            Runner-up
          </span>
        )}
      </div>

      <div className="relative mt-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-display text-[0.58rem] font-bold uppercase tracking-[0.24em] text-ink-on-bright/45">
            Team score
          </p>
          <p
            className="mt-1 font-mono text-5xl font-black leading-none tracking-[-0.06em]"
            style={{ color: isWinner ? "#047857" : accentText }}
          >
            {team.totalScore.toLocaleString()}
          </p>
        </div>
        <div className="text-right">
          <p className="font-display text-[0.58rem] font-bold uppercase tracking-[0.16em] text-ink-on-bright/50">
            {team.characters.length} fighters
          </p>
          <p className="mt-1 font-mono text-sm font-bold text-ink-on-bright/70">
            {average.toLocaleString()} avg
          </p>
        </div>
      </div>

      <div
        className="relative mt-4 h-2 overflow-hidden rounded-full bg-ink-on-bright/10"
        role="progressbar"
        aria-label={`${team.playerName} team score relative to the highest team`}
        aria-valuemin={0}
        aria-valuemax={highestTeamScore}
        aria-valuenow={team.totalScore}
      >
        <div
          className="h-full rounded-full"
          style={{
            width: `${percentage}%`,
            background: `linear-gradient(90deg, ${style.accent}, ${style.accent2})`,
          }}
        />
      </div>

      <div className="relative mt-4 flex flex-wrap gap-1.5">
        <span className="inline-flex items-center rounded-full border border-ink-on-bright/10 bg-white/65 px-2.5 py-1 font-display text-[0.54rem] font-bold uppercase tracking-[0.12em] text-ink-on-bright/55">
          {record.wins} role win{record.wins === 1 ? "" : "s"}
        </span>
        <span className="inline-flex items-center rounded-full border border-ink-on-bright/10 bg-white/65 px-2.5 py-1 font-display text-[0.54rem] font-bold uppercase tracking-[0.12em] text-ink-on-bright/55">
          {record.ties} tied
        </span>
        <span
          className="inline-flex items-center rounded-full border px-2.5 py-1 font-display text-[0.54rem] font-bold uppercase tracking-[0.12em]"
          style={{
            borderColor: `${style.accent}33`,
            background: `${style.accent}12`,
            color: accentText,
          }}
        >
          {percentage}% of leader
        </span>
      </div>

      <div className="relative mt-5 border-t border-ink-on-bright/10 pt-4">
        <div className="flex items-center justify-between gap-3">
          <p className="font-display text-[0.58rem] font-bold uppercase tracking-[0.24em] text-ink-on-bright/45">
            Drafted roster
          </p>
          <p className="text-[0.62rem] text-ink-on-bright/40">
            Score + role
          </p>
        </div>

        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {team.characters.map((character) => (
            <RosterCharacterCard
              key={character.slotId}
              character={character}
              maxScore={maxCharacterScore}
              teamAccent={style.accent}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

function RoleBreakdown({ character }: { character: BattleCharacterScore }) {
  return (
    <details className="mt-3 border-t border-ink-on-bright/10 pt-3">
      <summary className="cursor-pointer list-none text-[0.56rem] font-bold uppercase tracking-[0.16em] text-ink-on-bright/40 transition-colors hover:text-ink-on-bright/70">
        Stat × role weights
      </summary>
      <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2">
        {STAT_KEYS.map((statKey) => (
          <div
            key={statKey}
            className="flex items-center justify-between gap-2 text-[0.62rem]"
          >
            <dt className="text-ink-on-bright/45">{STAT_LABELS[statKey]}</dt>
            <dd className="font-mono text-ink-on-bright/70">
              {character.stats[statKey].toLocaleString()} ×{" "}
              {character.weights[statKey]}%
            </dd>
          </div>
        ))}
      </dl>
    </details>
  );
}

function ComparisonSide({
  character,
  team,
  winner,
}: {
  character: BattleCharacterScore;
  team: BattleTeamResult;
  winner: boolean;
}) {
  const style = TEAM_ACCENT[team.playerId];
  const accentText = readableAccent(style.accent);

  return (
    <div
      className={`relative overflow-hidden rounded-2xl border p-3.5 ${
        winner
          ? "border-emerald-700/25 bg-emerald-50/80"
          : "border-ink-on-bright/10 bg-white/55"
      }`}
    >
      <div className="flex items-start gap-3">
        <CharacterVisual character={character} className="h-16 w-16 shrink-0" />
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <span className="truncate font-display text-[0.56rem] font-bold uppercase tracking-[0.16em] text-ink-on-bright/45">
              {character.label}
            </span>
            {winner && (
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-emerald-700/20 bg-emerald-50 px-1.5 py-0.5 text-[0.48rem] font-bold uppercase tracking-[0.12em] text-emerald-950">
                <CheckGlyph className="h-2.5 w-2.5" />
                Role win
              </span>
            )}
          </div>
          <p
            className="mt-1 break-words font-display text-lg font-extrabold uppercase leading-[1.05] tracking-[0.02em] text-ink-on-bright"
            title={character.characterName}
          >
            {character.characterName}
          </p>
          <p className="mt-1 break-words text-[0.62rem] text-ink-on-bright/45">
            {team.playerName}
          </p>
          <p
            className="mt-2 font-mono text-xl font-black leading-none"
            style={{ color: winner ? "#047857" : accentText }}
          >
            {character.score.toLocaleString()}
          </p>
        </div>
      </div>

      <RoleBreakdown character={character} />
    </div>
  );
}

function ComparisonRow({
  comparison,
  result,
}: {
  comparison: BattleComparison;
  result: BattleResult;
}) {
  const player1Won = comparison.player1.score > comparison.player2.score;
  const player2Won = comparison.player2.score > comparison.player1.score;
  const margin = comparisonMargin(comparison);
  const leader = player1Won
    ? result.teams.player1
    : player2Won
      ? result.teams.player2
      : null;

  return (
    <article className="rounded-2xl border border-ink-on-bright/10 bg-white/45 p-3.5 sm:p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-display text-base font-extrabold uppercase tracking-[0.04em] text-ink-on-bright">
          {comparison.role}
        </h3>
        <span
          className={`inline-flex items-center rounded-full border px-2.5 py-1 text-[0.52rem] font-bold uppercase tracking-[0.12em] ${
            leader
              ? "border-emerald-700/20 bg-emerald-50 text-emerald-950"
              : "border-amber-700/20 bg-amber-50 text-amber-950"
          }`}
        >
          {leader
            ? `${leader.playerName} +${margin.toLocaleString()}`
            : `Tied · ${margin.toLocaleString()}`}
        </span>
      </div>

      <div className="mt-3 grid gap-3 md:grid-cols-2">
        <ComparisonSide
          character={comparison.player1}
          team={result.teams.player1}
          winner={player1Won}
        />
        <ComparisonSide
          character={comparison.player2}
          team={result.teams.player2}
          winner={player2Won}
        />
      </div>
    </article>
  );
}

function HighlightMetric({
  label,
  value,
  detail,
  accent,
}: {
  label: string;
  value: string;
  detail: string;
  accent: string;
}) {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-ink-on-bright/10 bg-white/70 p-4">
      <span
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-1"
        style={{ background: accent }}
      />
      <p className="font-display text-[0.54rem] font-bold uppercase tracking-[0.2em] text-ink-on-bright/45">
        {label}
      </p>
      <p className="mt-2 break-words font-display text-xl font-extrabold uppercase tracking-[0.02em] text-ink-on-bright">
        {value}
      </p>
      <p className="mt-1 break-words text-[0.66rem] text-ink-on-bright/50">
        {detail}
      </p>
    </div>
  );
}

function MatchHighlights({ result }: { result: BattleResult }) {
  const allCharacters = (["player1", "player2"] as const).flatMap(
    (playerId) =>
      result.teams[playerId].characters.map((character) => ({
        ...character,
        playerId,
        playerName: result.teams[playerId].playerName,
      })),
  );
  const topCharacter = allCharacters.reduce((best, character) =>
    character.score > best.score ? character : best,
  );
  const closestComparison = result.comparisons.reduce((best, comparison) =>
    comparisonMargin(comparison) < comparisonMargin(best)
      ? comparison
      : best,
  );
  const widestComparison = result.comparisons.reduce((best, comparison) =>
    comparisonMargin(comparison) > comparisonMargin(best)
      ? comparison
      : best,
  );
  const player1Roles = roleRecord(result, "player1");
  const player2Roles = roleRecord(result, "player2");

  return (
    <section
      aria-labelledby="match-highlights-title"
      className="surface-bright relative overflow-hidden rounded-[2rem] p-5 sm:p-7"
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-amber-300/25 blur-[72px]"
      />
      <div className="relative flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-display text-[0.58rem] font-bold uppercase tracking-[0.26em] text-ink-on-bright/45">
            Performance spotlight
          </p>
          <h2
            id="match-highlights-title"
            className="mt-2 font-display text-3xl font-extrabold uppercase tracking-[0.02em] text-ink-on-bright"
          >
            The match in numbers
          </h2>
        </div>
        <p className="max-w-md text-sm leading-relaxed text-ink-on-bright/55">
          Highlights are read directly from the existing battle scores. No
          additional rating is calculated here.
        </p>
      </div>

      <div className="relative mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <HighlightMetric
          label="Highest character score"
          value={topCharacter.characterName}
          detail={`${topCharacter.playerName} · ${topCharacter.label} · ${topCharacter.score.toLocaleString()}`}
          accent="#f59e0b"
        />
        <HighlightMetric
          label="Closest role"
          value={closestComparison.role}
          detail={`${comparisonMargin(closestComparison).toLocaleString()} point margin`}
          accent="#22d3ee"
        />
        <HighlightMetric
          label="Largest role margin"
          value={widestComparison.role}
          detail={`${comparisonMargin(widestComparison).toLocaleString()} point margin`}
          accent="#8b5cf6"
        />
        <HighlightMetric
          label="Role wins"
          value={`${player1Roles.wins} – ${player2Roles.wins}`}
          detail={`${player1Roles.ties} tied role${player1Roles.ties === 1 ? "" : "s"}`}
          accent="#10b981"
        />
      </div>
    </section>
  );
}

function MatchLedger({
  result,
  modeName,
  universeName,
}: {
  result: BattleResult;
  modeName: string;
  universeName: string;
}) {
  const rows = [
    {
      label: result.teams.player1.playerName,
      value: result.teams.player1.totalScore.toLocaleString(),
      playerId: "player1" as const,
    },
    {
      label: result.teams.player2.playerName,
      value: result.teams.player2.totalScore.toLocaleString(),
      playerId: "player2" as const,
    },
  ];

  return (
    <section className="relative overflow-hidden rounded-[2rem] border border-white/12 bg-[#0b1430]/90 p-6 text-white shadow-[0_34px_90px_-48px_rgba(2,8,30,0.95)] sm:p-7">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 grid-lines opacity-30"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full bg-cyan-400/15 blur-[70px]"
      />

      <div className="relative">
        <p className="font-display text-[0.58rem] font-bold uppercase tracking-[0.26em] text-cyan-300/75">
          Match ledger
        </p>
        <h2 className="mt-2 font-display text-2xl font-extrabold uppercase text-white">
          Every point accounted for
        </h2>

        <dl className="mt-5 divide-y divide-white/10 border-y border-white/10">
          {rows.map((row) => (
            <div
              key={row.playerId}
              className="flex items-center justify-between gap-4 py-3"
            >
              <dt className="flex min-w-0 items-center gap-2 text-sm text-white/55">
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 shrink-0 rounded-full"
                  style={{ background: TEAM_ACCENT[row.playerId].accent }}
                />
                <span className="break-words">{row.label}</span>
              </dt>
              <dd className="font-mono text-lg font-bold text-white">
                {row.value}
              </dd>
            </div>
          ))}
          <div className="flex items-center justify-between gap-4 py-3">
            <dt className="text-sm text-white/55">Score difference</dt>
            <dd className="font-mono text-lg font-bold text-amber-200">
              {result.scoreDifference.toLocaleString()}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-4 py-3">
            <dt className="text-sm text-white/55">Outcome</dt>
            <dd className="font-display text-sm font-extrabold uppercase tracking-[0.08em] text-white">
              {result.outcome === "draw" ? "Draw" : `${result.winnerName} wins`}
            </dd>
          </div>
        </dl>

        <div className="mt-5 flex flex-wrap gap-2">
          <span className="inline-flex items-center rounded-full border border-white/12 bg-white/[0.05] px-3 py-1.5 text-[0.56rem] font-bold uppercase tracking-[0.14em] text-white/55">
            {modeName}
          </span>
          <span className="inline-flex items-center rounded-full border border-white/12 bg-white/[0.05] px-3 py-1.5 text-[0.56rem] font-bold uppercase tracking-[0.14em] text-white/55">
            {universeName}
          </span>
          <span className="inline-flex items-center rounded-full border border-white/12 bg-white/[0.05] px-3 py-1.5 text-[0.56rem] font-bold uppercase tracking-[0.14em] text-white/55">
            {result.teamSize} per team
          </span>
        </div>
      </div>
    </section>
  );
}

function HeroScore({
  team,
  winner,
  isDraw,
  isCpu,
}: {
  team: BattleTeamResult;
  winner: boolean;
  isDraw: boolean;
  isCpu: boolean;
}) {
  const style = TEAM_ACCENT[team.playerId];
  const accentText = readableAccent(style.accent);

  return (
    <div
      className={`relative overflow-hidden rounded-2xl border bg-white/70 px-4 py-3.5 text-left ${
        winner && !isDraw
          ? "border-emerald-700/25 shadow-[0_18px_42px_-28px_rgba(4,120,87,0.7)]"
          : "border-ink-on-bright/10"
      }`}
    >
      <span
        aria-hidden="true"
        className="absolute inset-y-0 left-0 w-1"
        style={{
          background: `linear-gradient(180deg, ${style.accent}, ${style.accent2})`,
        }}
      />
      <div className="pl-2">
        <p className="break-words font-display text-[0.54rem] font-bold uppercase tracking-[0.18em] text-ink-on-bright/45">
          {teamSeatLabel(team.playerId, isCpu)} · {team.playerName}
        </p>
        <p
          className="mt-1 font-mono text-2xl font-black leading-none"
          style={{ color: winner && !isDraw ? "#047857" : accentText }}
        >
          {team.totalScore.toLocaleString()}
        </p>
      </div>
    </div>
  );
}

function ResultAnnouncement({
  result,
  isCpu,
  modeName,
  universeName,
}: {
  result: BattleResult;
  isCpu: boolean;
  modeName: string;
  universeName: string;
}) {
  const isDraw = result.outcome === "draw";
  const winnerTeam = result.winnerId ? result.teams[result.winnerId] : null;
  const accent = winnerTeam
    ? TEAM_ACCENT[winnerTeam.playerId].accent
    : "#f59e0b";
  const accent2 = winnerTeam
    ? TEAM_ACCENT[winnerTeam.playerId].accent2
    : "#facc15";

  return (
    <section
      aria-labelledby="results-title"
      className="surface-bright animate-reveal relative overflow-hidden rounded-[2.25rem] px-5 py-8 text-center shadow-[0_42px_110px_-52px_rgba(3,8,31,0.95)] sm:px-10 sm:py-11"
      style={{ borderColor: `${accent}55` }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage: `radial-gradient(circle at 18% 12%, ${accent}30 0%, transparent 46%), radial-gradient(circle at 84% 88%, ${accent2}2b 0%, transparent 48%)`,
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 grid-lines opacity-[0.14]"
      />

      <div className="relative">
        <div className="flex flex-wrap items-center justify-center gap-2">
          <Eyebrow tone="light">Match verdict</Eyebrow>
          <span className="inline-flex items-center rounded-full border border-ink-on-bright/10 bg-white/70 px-3 py-1.5 text-[0.56rem] font-bold uppercase tracking-[0.16em] text-ink-on-bright/55">
            {modeName}
          </span>
          <span className="inline-flex items-center rounded-full border border-ink-on-bright/10 bg-white/70 px-3 py-1.5 text-[0.56rem] font-bold uppercase tracking-[0.16em] text-ink-on-bright/55">
            {universeName}
          </span>
        </div>

        <div
          className={`mx-auto mt-7 flex h-20 w-20 items-center justify-center rounded-[1.6rem] border shadow-[0_24px_54px_-26px_rgba(18,23,51,0.55)] ${
            isDraw
              ? "border-amber-600/25 bg-amber-50 text-amber-700"
              : "border-amber-500/30 bg-linear-to-br from-amber-50 to-orange-100 text-amber-700"
          }`}
        >
          <TrophyGlyph className="h-10 w-10" />
        </div>

        <p
          className={`mt-6 font-display text-[0.66rem] font-bold uppercase tracking-[0.42em] ${
            isDraw ? "text-amber-700" : "text-emerald-700"
          }`}
        >
          {isDraw ? "Draw" : "Champion"}
        </p>

        <h1
          id="results-title"
          className="mx-auto mt-2 max-w-5xl break-words font-display text-[clamp(3rem,9vw,6.8rem)] font-extrabold uppercase leading-[0.86] tracking-[0.01em] text-ink-on-bright"
        >
          {isDraw ? "Dead heat" : result.winnerName}
        </h1>

        <div
          aria-hidden="true"
          className="mx-auto mt-5 h-1.5 w-24 rounded-full"
          style={{
            background: `linear-gradient(90deg, ${accent}, ${accent2})`,
          }}
        />

        <p className="mx-auto mt-5 max-w-2xl text-sm leading-relaxed text-ink-on-bright/60 sm:text-base">
          {isDraw ? (
            <>
              {result.teams.player1.playerName} and{" "}
              {result.teams.player2.playerName} finish level at{" "}
              {result.teams.player1.totalScore.toLocaleString()} points each.
            </>
          ) : (
            <>
              {result.winnerName} takes the match by{" "}
              {result.scoreDifference.toLocaleString()} points.{" "}
              {result.loserName} finishes second.
            </>
          )}
        </p>

        <div className="mx-auto mt-7 grid max-w-3xl gap-2.5 sm:grid-cols-[1fr_auto_1fr] sm:items-stretch">
          <HeroScore
            team={result.teams.player1}
            winner={result.winnerId === "player1"}
            isDraw={isDraw}
            isCpu={isCpu}
          />
          <div className="flex items-center justify-center">
            <span className="inline-flex min-h-9 items-center rounded-full border border-ink-on-bright/10 bg-white/70 px-4 font-display text-[0.58rem] font-bold uppercase tracking-[0.16em] text-ink-on-bright/55">
              {isDraw
                ? "Tied"
                : `+${result.scoreDifference.toLocaleString()}`}
            </span>
          </div>
          <HeroScore
            team={result.teams.player2}
            winner={result.winnerId === "player2"}
            isDraw={isDraw}
            isCpu={isCpu}
          />
        </div>

        <p className="mt-4 text-[0.62rem] font-bold uppercase tracking-[0.14em] text-ink-on-bright/35">
          {teamSeatLabel("player1", isCpu)} vs{" "}
          {teamSeatLabel("player2", isCpu)} · {result.teamSize} fighters per team
        </p>
      </div>
    </section>
  );
}

function ResultsStateFrame({
  children,
  centered = false,
}: {
  children: ReactNode;
  centered?: boolean;
}) {
  return (
    <div
      className={`relative px-5 pb-24 pt-28 sm:px-8 ${
        centered ? "flex min-h-[70vh] items-center justify-center" : "min-h-[70vh]"
      }`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      >
        <div className="absolute inset-0 grid-lines opacity-70 [mask-image:radial-gradient(ellipse_at_top,black_10%,transparent_70%)]" />
        <div className="absolute inset-0 starfield opacity-50" />
        <div className="absolute left-1/2 top-0 h-[28rem] w-[28rem] -translate-x-1/2 rounded-full bg-cyan-500/10 blur-[130px]" />
      </div>
      <div className="mx-auto w-full max-w-3xl">{children}</div>
    </div>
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
      <ResultsStateFrame centered>
        <div className="surface-bright relative overflow-hidden rounded-[2rem] px-8 py-10 text-center sm:px-12">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 -top-16 h-44 w-44 rounded-full bg-cyan-300/25 blur-[60px]"
          />
          <div className="relative">
            <p className="font-display text-[0.62rem] font-bold uppercase tracking-[0.28em] text-ink-on-bright/45">
              Preparing the arena
            </p>
            <p className="mt-3 animate-breathe font-display text-2xl font-extrabold uppercase tracking-[0.04em] text-ink-on-bright">
              Loading battle results…
            </p>
          </div>
        </div>
      </ResultsStateFrame>
    );
  }

  if (!storedDraft) {
    return (
      <ResultsStateFrame>
        <div className="surface-bright relative overflow-hidden rounded-[2rem] p-8 text-center sm:p-12">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -left-20 -top-20 h-52 w-52 rounded-full bg-violet-300/25 blur-[70px]"
          />
          <div className="relative">
            <Eyebrow tone="light">No active match</Eyebrow>
            <h1 className="mt-6 font-display text-4xl font-extrabold uppercase text-ink-on-bright sm:text-5xl">
              No battle found
            </h1>
            <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-ink-on-bright/60">
              Complete a draft before opening the battle results. The finished
              match must still be saved in this browser.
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
                className="inline-flex min-h-12 items-center justify-center rounded-full border border-ink-on-bright/15 bg-white/70 px-7 text-sm font-bold uppercase tracking-[0.08em] text-ink-on-bright transition-all duration-300 hover:-translate-y-0.5 hover:border-ink-on-bright/30"
              >
                Return home
              </Link>
            </div>
          </div>
        </div>
      </ResultsStateFrame>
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
      <ResultsStateFrame centered>
        <div className="surface-bright rounded-[2rem] px-8 py-9 text-center">
          <p className="font-display text-sm font-extrabold uppercase tracking-[0.2em] text-ink-on-bright">
            Calculating battle scores…
          </p>
          <p className="mt-2 text-sm text-ink-on-bright/55">
            No winner is declared until every role has been scored.
          </p>
        </div>
      </ResultsStateFrame>
    );
  }

  if (!calculation.ok) {
    return (
      <ResultsStateFrame>
        <div className="surface-bright relative overflow-hidden rounded-[2rem] p-8 text-center sm:p-12">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -right-20 -top-20 h-52 w-52 rounded-full bg-rose-300/25 blur-[70px]"
          />
          <div className="relative">
            <Eyebrow tone="light">Battle locked</Eyebrow>
            <h1 className="mt-6 font-display text-4xl font-extrabold uppercase text-ink-on-bright sm:text-5xl">
              The battle cannot start
            </h1>
            <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-ink-on-bright/60">
              {calculation.error}
            </p>
            <p className="mt-4 text-xs font-bold uppercase tracking-[0.16em] text-rose-700/80">
              {filledPlayer1}/{teamSize} · {filledPlayer2}/{teamSize} roles filled
            </p>
            <Link
              href="/arena"
              className="mt-8 inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-ink-on-bright/15 bg-white/70 px-7 text-sm font-bold uppercase tracking-[0.08em] text-ink-on-bright transition-all duration-300 hover:-translate-y-0.5 hover:border-ink-on-bright/30"
            >
              Return to the arena
              <ArrowGlyph className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </ResultsStateFrame>
    );
  }

  if (!draftComplete) {
    return (
      <ResultsStateFrame>
        <div className="surface-bright relative overflow-hidden rounded-[2rem] p-8 text-center sm:p-12">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -left-20 -top-20 h-52 w-52 rounded-full bg-amber-300/30 blur-[70px]"
          />
          <div className="relative">
            <Eyebrow tone="light">Draft in progress</Eyebrow>
            <h1 className="mt-6 font-display text-4xl font-extrabold uppercase text-ink-on-bright sm:text-5xl">
              Battle not ready
            </h1>
            <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-ink-on-bright/60">
              Both rosters must be complete before the battle can begin.
            </p>
            <Link
              href="/arena"
              className="mt-8 inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-ink-on-bright/15 bg-white/70 px-7 text-sm font-bold uppercase tracking-[0.08em] text-ink-on-bright transition-all duration-300 hover:-translate-y-0.5 hover:border-ink-on-bright/30"
            >
              Finish the draft
              <ArrowGlyph className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </ResultsStateFrame>
    );
  }

  const result = calculation.result;
  const isCpu = storedDraft.state.config.mode === "cpu";
  const modeName = DRAFT_MODE_MAP[storedDraft.state.config.mode].name;
  const universeName = UNIVERSE_MAP[storedDraft.state.universe].name;
  const maxCharacterScore = Math.max(
    ...result.teams.player1.characters.map((character) => character.score),
    ...result.teams.player2.characters.map((character) => character.score),
    1,
  );

  return (
    <div className="relative pb-24 pt-28 sm:pt-32">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      >
        <div className="absolute inset-0 grid-lines [mask-image:radial-gradient(ellipse_at_top,black_10%,transparent_70%)]" />
        <div className="absolute inset-0 starfield opacity-50" />
        <div className="absolute left-1/2 top-0 h-[32rem] w-[32rem] -translate-x-1/2 rounded-full bg-cyan-500/10 blur-[140px]" />
        <div className="absolute -left-32 top-72 h-[24rem] w-[24rem] animate-aurora rounded-full bg-violet-500/15 blur-[120px]" />
      </div>

      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/arena"
            className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-white/45 transition-colors hover:text-white"
          >
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/12 transition-colors hover:border-white/30">
              <ArrowGlyph className="h-4 w-4 rotate-180" />
            </span>
            Back to the arena
          </Link>
          <span className="inline-flex items-center gap-2 rounded-full border border-emerald-300/35 bg-emerald-400/12 px-3.5 py-1.5 text-[0.6rem] font-bold uppercase tracking-[0.16em] text-emerald-100">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" />
            Battle calculation complete
          </span>
        </div>

        <div className="mt-8">
          <ResultAnnouncement
            result={result}
            isCpu={isCpu}
            modeName={modeName}
            universeName={universeName}
          />
        </div>

        <div className="mt-6 grid gap-5 lg:grid-cols-2">
          <TeamScoreCard
            team={result.teams.player1}
            result={result}
            isCpu={isCpu}
            maxCharacterScore={maxCharacterScore}
          />
          <TeamScoreCard
            team={result.teams.player2}
            result={result}
            isCpu={isCpu}
            maxCharacterScore={maxCharacterScore}
          />
        </div>

        <div className="mt-6">
          <MatchHighlights result={result} />
        </div>

        <section
          aria-labelledby="breakdown-title"
          className="surface-bright relative mt-6 overflow-hidden rounded-[2rem] p-5 sm:p-7"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -left-24 -top-24 h-64 w-64 rounded-full bg-cyan-300/25 blur-[72px]"
          />
          <div className="relative flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-display text-[0.58rem] font-bold uppercase tracking-[0.26em] text-ink-on-bright/45">
                Head-to-head breakdown
              </p>
              <h2
                id="breakdown-title"
                className="mt-2 font-display text-3xl font-extrabold uppercase tracking-[0.02em] text-ink-on-bright"
              >
                Role by role
              </h2>
            </div>
            <p className="text-sm text-ink-on-bright/50">
              {result.scoreDifference.toLocaleString()} point difference
            </p>
          </div>

          <div className="relative mt-5 space-y-3">
            {result.comparisons.map((comparison, index) => (
              <ComparisonRow
                key={`${comparison.role}-${index}`}
                comparison={comparison}
                result={result}
              />
            ))}
          </div>
        </section>

        <div className="mt-6 grid gap-5 lg:grid-cols-[1.2fr_0.8fr]">
          <section className="surface-bright relative overflow-hidden rounded-[2rem] p-5 sm:p-7">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -right-20 -top-20 h-52 w-52 rounded-full bg-violet-300/25 blur-[66px]"
            />
            <div className="relative">
              <p className="font-display text-[0.58rem] font-bold uppercase tracking-[0.26em] text-ink-on-bright/45">
                Transparent scoring
              </p>
              <h2 className="mt-2 font-display text-2xl font-extrabold uppercase text-ink-on-bright">
                How the winner was calculated
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-ink-on-bright/60">
                {BATTLE_SCORE_FORMULA}
              </p>
              <p className="mt-3 text-sm leading-relaxed text-ink-on-bright/60">
                Every role has a fixed weight profile totaling 100%. All eight
                stats contribute, the assigned role changes their influence, and
                equal team totals always produce a draw.
              </p>
            </div>
          </section>

          <MatchLedger
            result={result}
            modeName={modeName}
            universeName={universeName}
          />
        </div>

        <section
          aria-labelledby="results-actions-title"
          className="relative mt-8 overflow-hidden rounded-[2rem] border border-white/12 bg-linear-to-br from-white/[0.085] via-white/[0.035] to-transparent p-6 text-center sm:p-8"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 grid-lines opacity-30"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-0 h-40 w-40 -translate-x-1/2 -translate-y-1/2 rounded-full bg-violet-400/20 blur-[70px]"
          />
          <div className="relative">
            <p className="font-display text-[0.58rem] font-bold uppercase tracking-[0.28em] text-cyan-300/75">
              Run it back
            </p>
            <h2
              id="results-actions-title"
              className="mt-2 font-display text-3xl font-extrabold uppercase text-white sm:text-4xl"
            >
              One more draft?
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-white/50">
              The board resets, the rivalry does not. Start a fresh draft or head
              back to the homepage.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Button type="button" onClick={playAgain}>
                Play again
                <ArrowGlyph className="h-4 w-4" />
              </Button>
              <Link
                href="/"
                className="button-secondary inline-flex min-h-12 items-center justify-center rounded-full px-7 text-sm font-bold uppercase tracking-[0.08em] transition-all duration-300 hover:-translate-y-0.5 hover:brightness-[1.03]"
              >
                Return home
              </Link>
              <Link
                href="/arena"
                className="inline-flex min-h-12 items-center justify-center rounded-full border border-white/15 px-7 text-sm font-bold uppercase tracking-[0.08em] text-white/60 transition-all duration-300 hover:-translate-y-0.5 hover:border-white/35 hover:text-white"
              >
                Back to arena
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
