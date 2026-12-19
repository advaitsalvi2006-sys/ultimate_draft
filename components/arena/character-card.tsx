"use client";

import type { CSSProperties } from "react";

import {
  BoltGlyph,
  BubblesGlyph,
  ClapperGlyph,
  LayersGlyph,
  PadGlyph,
  ShieldGlyph,
  SparkGlyph,
} from "@/components/ui/glyphs";
import {
  STAT_KEYS,
  STAT_LABELS,
  overallRating,
  type Character,
  type StatKey,
} from "@/lib/characters/types";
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

function topStat(character: Character): { key: StatKey; value: number } {
  return STAT_KEYS.reduce(
    (best, key) =>
      character.stats[key] > best.value
        ? { key, value: character.stats[key] }
        : best,
    { key: STAT_KEYS[0], value: character.stats[STAT_KEYS[0]] },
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
  const Glyph = GLYPHS[universe.glyph];
  const isHero = character.category === "hero";
  const overall = overallRating(character.stats);
  const signature = topStat(character);
  const initials = initialsFor(character.name);
  const pattern = getPatternStyle(hashString(`${character.id}:${character.name}`));

  return (
    <div className="relative">
      <article
        data-character-card={character.id}
        data-category={character.category}
        aria-label={`${character.name}, ${universe.name}, ${
          isHero ? "hero" : "villain"
        }`}
        className="character-card-reveal surface-bright relative overflow-hidden rounded-[1.75rem] p-2.5 shadow-[0_36px_90px_-38px_rgba(3,8,31,0.9)]"
        style={{
          borderColor: `${accent}73`,
          boxShadow: `0 36px 90px -38px rgba(3,8,31,0.9), 0 24px 64px -38px ${accent}`,
        }}
      >
        <div
          aria-hidden="true"
          className="relative h-36 overflow-hidden rounded-[1.35rem] sm:h-40"
          style={{
            backgroundImage: `radial-gradient(circle at 16% 18%, ${accent}dd 0%, transparent 48%), radial-gradient(circle at 88% 84%, ${accent2}b8 0%, transparent 52%), linear-gradient(145deg, #0a1230 0%, #15214e 54%, #09162f 100%)`,
          }}
        >
          <span aria-hidden="true" className="absolute inset-0" style={pattern} />
          <span
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-16 bg-linear-to-t from-[#060c24]/80 to-transparent"
          />
          <span
            aria-hidden="true"
            className="absolute -bottom-8 right-2 select-none font-display text-[6.5rem] font-black uppercase leading-none tracking-[-0.08em] text-white/[0.16]"
          >
            {initials}
          </span>

          <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-[#081026]/60 px-2.5 py-1 text-[0.56rem] font-bold uppercase tracking-[0.14em] text-white backdrop-blur-md">
            <span
              className="h-1.5 w-1.5 rounded-full"
              style={{ background: universe.accent2 }}
            />
            {universe.name}
          </span>

          <span
            aria-hidden="true"
            className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-xl border border-white/60 text-white shadow-[0_12px_26px_-16px_rgba(0,0,0,0.85)]"
            style={{
              background: `linear-gradient(135deg, ${universe.accent}, ${universe.accent2})`,
            }}
          >
            <Glyph className="h-5 w-5" />
          </span>

          <span className="absolute bottom-3 left-3 inline-flex max-w-[62%] items-center gap-1.5 rounded-full border border-white/20 bg-[#081026]/55 px-2.5 py-1 text-[0.54rem] font-bold uppercase tracking-[0.12em] text-white/85 backdrop-blur-md">
            Signature · {STAT_LABELS[signature.key]} {signature.value.toLocaleString()}
          </span>

          <span className="absolute bottom-3 right-3 rounded-2xl border border-white/25 bg-[#081026]/70 px-3 py-1.5 text-right backdrop-blur-md">
            <span className="block font-display text-[0.5rem] font-bold uppercase tracking-[0.18em] text-white/55">
              Overall
            </span>
            <span className="block font-display text-xl font-extrabold leading-none text-white">
              {overall.toLocaleString()}
            </span>
          </span>
        </div>

        <div className="relative px-3 pb-4 pt-4 sm:px-4">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center rounded-full border px-2.5 py-1 text-[0.58rem] font-bold uppercase tracking-[0.14em] ${
                isHero
                  ? "border-cyan-700/20 bg-cyan-50 text-cyan-950"
                  : "border-rose-600/20 bg-rose-50 text-rose-950"
              }`}
            >
              {isHero ? "Hero" : "Villain"}
            </span>
            {character.form && (
              <span className="inline-flex items-center rounded-full border border-ink-on-bright/12 bg-white/70 px-2.5 py-1 text-[0.58rem] font-bold uppercase tracking-[0.14em] text-ink-on-bright/60">
                {character.form}
              </span>
            )}
          </div>

          <h3 className="mt-3 font-display text-[2rem] font-extrabold uppercase leading-[0.95] tracking-[0.02em] text-ink-on-bright sm:text-4xl">
            {character.name}
          </h3>

          <p className="mt-2.5 text-sm leading-relaxed text-ink-on-bright/65">
            {character.description}
          </p>

          <div className="mt-5 border-t border-ink-on-bright/10 pt-4">
            <div className="flex items-center justify-between gap-3">
              <p className="font-display text-[0.6rem] font-bold uppercase tracking-[0.22em] text-ink-on-bright/45">
                Battle stats
              </p>
              <p className="font-display text-[0.6rem] font-bold uppercase tracking-[0.18em] text-ink-on-bright/45">
                {STAT_KEYS.length} ratings
              </p>
            </div>

            <dl className="mt-3 grid grid-cols-2 gap-x-5 gap-y-3.5">
              {STAT_KEYS.map((key) => {
                const value = character.stats[key];
                return (
                  <div key={key} className="min-w-0">
                    <dt className="flex items-baseline justify-between gap-2">
                      <span className="truncate font-display text-[0.56rem] font-bold uppercase tracking-[0.13em] text-ink-on-bright/50">
                        {STAT_LABELS[key]}
                      </span>
                      <span className="shrink-0 font-mono text-[0.72rem] font-bold text-ink-on-bright">
                        {value.toLocaleString()}
                      </span>
                    </dt>
                    <dd className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-ink-on-bright/10">
                      <span
                        className="block h-full rounded-full transition-[width] duration-700"
                        style={{
                          width: `${Math.max(2, (value / 9999) * 100)}%`,
                          background: `linear-gradient(90deg, ${accent}, ${accent2})`,
                        }}
                      />
                    </dd>
                  </div>
                );
              })}
            </dl>
          </div>
        </div>
      </article>

      <div
        aria-hidden="true"
        className="character-card-seal pointer-events-none absolute inset-0 z-10 overflow-hidden rounded-[1.75rem] border border-white/20 p-2.5"
        style={{
          backgroundImage: `radial-gradient(circle at 18% 18%, ${accent}66 0%, transparent 46%), radial-gradient(circle at 86% 82%, ${accent2}4d 0%, transparent 50%), linear-gradient(150deg, #141d45 0%, #0a1128 58%, #060b20 100%)`,
        }}
      >
        <span aria-hidden="true" className="absolute inset-2.5 rounded-[1.35rem]" style={pattern} />
        <span
          aria-hidden="true"
          className="absolute inset-2.5 rounded-[1.35rem] bg-linear-to-t from-[#060c24]/85 via-transparent to-white/[0.06]"
        />
        <div className="relative flex h-full flex-col items-center justify-center gap-3 text-center">
          <span className="flex h-16 w-16 items-center justify-center rounded-2xl border border-white/25 bg-white/[0.07] font-display text-2xl font-extrabold text-white shadow-[0_18px_42px_-22px_rgba(0,0,0,0.9)]">
            ?
          </span>
          <div>
            <p className="font-display text-[0.62rem] font-bold uppercase tracking-[0.3em] text-amber-200/90">
              Sealing the draw
            </p>
            <p className="mt-1 text-sm text-white/50">Reading the pool…</p>
          </div>
        </div>
      </div>
    </div>
  );
}
