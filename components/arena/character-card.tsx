"use client";

import type { Character } from "@/lib/characters/types";
import { STAT_KEYS, STAT_LABELS, overallRating } from "@/lib/characters/types";
import { UNIVERSE_MAP } from "@/lib/universes";

function initialsFor(name: string): string {
  const parts = name.split(/[\s-]+/).filter(Boolean);

  if (parts.length === 0) return "??";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();

  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function Emblem({
  character,
  accent,
  accent2,
}: {
  character: Character;
  accent: string;
  accent2: string;
}) {
  return (
    <div className="relative flex h-24 w-24 shrink-0 items-center justify-center">
      <span className="absolute inset-0 animate-[spin_18s_linear_infinite] rounded-full border border-dashed border-white/15" />
      <span
        className="absolute inset-2 rounded-full blur-[2px]"
        style={{
          background: `radial-gradient(circle at 32% 28%, ${accent2}cc 0%, ${accent}88 45%, rgba(5,6,14,0.9) 100%)`,
        }}
      />
      <span className="relative font-display text-3xl font-extrabold tracking-[0.06em] text-white drop-shadow-[0_4px_18px_rgba(0,0,0,0.8)]">
        {initialsFor(character.name)}
      </span>
    </div>
  );
}

function StatRow({
  label,
  value,
  accent,
  accent2,
}: {
  label: string;
  value: number;
  accent: string;
  accent2: string;
}) {
  return (
    <div className="flex items-center gap-3">
      <span className="w-20 shrink-0 truncate font-display text-[0.56rem] font-bold uppercase tracking-[0.1em] text-white/45">
        {label}
      </span>
      <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/8">
        <span
          className="block h-full rounded-full transition-[width] duration-700"
          style={{
            width: `${Math.max(2, (value / 9999) * 100)}%`,
            background: `linear-gradient(90deg, ${accent}, ${accent2})`,
          }}
        />
      </span>
      <span className="w-12 shrink-0 text-right font-mono text-xs font-bold text-white/80">
        {value.toLocaleString()}
      </span>
    </div>
  );
}

export function CharacterCard({
  character,
  accent,
  accent2,
}: {
  character: Character;
  accent: string;
  accent2: string;
}) {
  const universe = UNIVERSE_MAP[character.universe];
  const isHero = character.category === "hero";

  return (
    <div className="relative" key={character.id}>
      <article
        className="@container relative overflow-hidden rounded-[1.75rem] border bg-linear-to-br from-white/[0.075] via-white/[0.02] to-white/[0.01] shadow-[0_40px_120px_-45px_rgba(0,0,0,0.95)]"
        style={{
          borderColor: `${accent}66`,
          animation: "card-reveal 0.8s cubic-bezier(0.16, 1, 0.3, 1) 0.28s both",
        }}
      >
        <div
          className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full blur-[90px]"
          style={{ background: accent }}
        />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-white/45 to-transparent" />

        <div className="relative flex flex-wrap items-start gap-5 p-6 sm:p-7">
          <Emblem character={character} accent={accent} accent2={accent2} />

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="inline-flex items-center rounded-full border px-2.5 py-1 text-[0.58rem] font-bold uppercase tracking-[0.16em]"
                style={{
                  borderColor: `${universe.accent}66`,
                  background: `${universe.accent}1f`,
                  color: universe.accent2,
                }}
              >
                {universe.name}
              </span>

              <span
                className={`inline-flex items-center rounded-full border px-2.5 py-1 text-[0.58rem] font-bold uppercase tracking-[0.16em] ${
                  isHero
                    ? "border-cyan-300/30 bg-cyan-300/10 text-cyan-200"
                    : "border-rose-400/30 bg-rose-500/10 text-rose-200"
                }`}
              >
                {isHero ? "Hero" : "Villain"}
              </span>

              {character.form && (
                <span className="inline-flex items-center rounded-full border border-white/12 bg-white/[0.04] px-2.5 py-1 text-[0.58rem] font-bold uppercase tracking-[0.16em] text-white/55">
                  {character.form}
                </span>
              )}
            </div>

            <h3 className="mt-3 font-display text-3xl font-extrabold uppercase leading-none tracking-[0.02em] text-white sm:text-4xl">
              {character.name}
            </h3>

            <p className="mt-3 text-sm leading-relaxed text-white/55">
              {character.description}
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-center">
            <p className="font-display text-[0.55rem] font-bold uppercase tracking-[0.24em] text-white/35">
              Overall
            </p>
            <p className="mt-1 font-display text-2xl font-extrabold text-white">
              {overallRating(character.stats).toLocaleString()}
            </p>
          </div>
        </div>

        <div className="relative border-t border-white/8 px-6 py-5 sm:px-7">
          <div className="grid gap-x-8 gap-y-2.5 @2xl:grid-cols-2">
            {STAT_KEYS.map((key) => (
              <StatRow
                key={key}
                label={STAT_LABELS[key]}
                value={character.stats[key]}
                accent={accent}
                accent2={accent2}
              />
            ))}
          </div>
        </div>
      </article>

      <div
        className="pointer-events-none absolute inset-0 z-10 overflow-hidden rounded-[1.75rem] border border-white/12 bg-linear-to-br from-white/[0.07] to-white/[0.015] p-8"
        style={{ animation: "seal-burst 0.36s ease-in 0.06s both" }}
      >
        <div className="pointer-events-none absolute inset-0 animate-shimmer bg-linear-to-r from-transparent via-white/12 to-transparent bg-[length:200%_100%]" />
        <div className="relative flex items-center gap-4">
          <span className="flex h-16 w-16 items-center justify-center rounded-2xl border border-white/12 bg-white/[0.05]">
            <span className="font-display text-2xl font-extrabold text-white/80">
              ?
            </span>
          </span>
          <div>
            <p className="font-display text-[0.6rem] font-bold uppercase tracking-[0.3em] text-amber-200/90">
              Sealing the draw
            </p>
            <p className="mt-1 text-sm text-white/45">Reading the pool…</p>
          </div>
        </div>
      </div>
    </div>
  );
}
