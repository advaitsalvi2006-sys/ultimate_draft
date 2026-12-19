"use client";

import {
  BoltGlyph,
  BubblesGlyph,
  CheckGlyph,
  ClapperGlyph,
  CrosshairGlyph,
  LayersGlyph,
  PadGlyph,
  ShieldGlyph,
  SparkGlyph,
} from "@/components/ui/glyphs";
import { Pill } from "@/components/ui/primitives";
import { useDraftSetup } from "@/components/draft/draft-setup-context";
import { getUniverseRosterSummary } from "@/lib/catalog/stats";
import { SELECTABLE_UNIVERSES, UNIVERSES, type Universe } from "@/lib/universes";

const GLYPHS = {
  shield: ShieldGlyph,
  bolt: BoltGlyph,
  spark: SparkGlyph,
  bubbles: BubblesGlyph,
  clapper: ClapperGlyph,
  pad: PadGlyph,
  layers: LayersGlyph,
} as const;

export function UniverseSelector() {
  const { setup, update } = useDraftSetup();
  const selected = SELECTABLE_UNIVERSES.find(
    (universe) => universe.id === setup.universe,
  );

  return (
    <div className="grid gap-8 lg:grid-cols-[1.45fr_0.95fr]">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {SELECTABLE_UNIVERSES.map((universe) => (
          <UniverseCard
            key={universe.id}
            universe={universe}
            selected={universe.id === setup.universe}
            onSelect={() => update({ universe: universe.id })}
          />
        ))}
      </div>

      {selected && <UniverseDetail universe={selected} />}
    </div>
  );
}

function UniverseCard({
  universe,
  selected,
  onSelect,
}: {
  universe: Universe;
  selected: boolean;
  onSelect: () => void;
}) {
  const Glyph = GLYPHS[universe.glyph];

  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={`group relative overflow-hidden rounded-3xl border p-6 text-left transition-all duration-400 ${
        selected
          ? "-translate-y-1 bg-white/[0.07]"
          : "border-white/10 bg-white/[0.03] hover:-translate-y-1 hover:border-white/20 hover:bg-white/[0.055]"
      }`}
      style={
        selected
          ? {
              borderColor: `${universe.accent}99`,
              boxShadow: `0 26px 60px -30px ${universe.accent}, inset 0 0 0 1px ${universe.accent}22`,
            }
          : undefined
      }
    >
      <span
        className={`pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full blur-[55px] transition-opacity duration-500 ${
          selected ? "opacity-100" : "opacity-0 group-hover:opacity-100"
        }`}
        style={{ background: universe.accent }}
      />

      {selected && (
        <span
          className="pointer-events-none absolute inset-x-0 top-0 h-px"
          style={{
            background: `linear-gradient(90deg, transparent, ${universe.accent2}, transparent)`,
          }}
        />
      )}

      <span className="relative flex items-start justify-between gap-3">
        <span
          className="flex h-12 w-12 items-center justify-center rounded-2xl border transition-transform duration-400 group-hover:scale-110"
          style={{
            background: `linear-gradient(140deg, ${universe.accent}33, ${universe.accent2}1a)`,
            borderColor: `${universe.accent}55`,
            color: universe.accent2,
          }}
        >
          <Glyph className="h-6 w-6" />
        </span>

        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[0.58rem] font-bold uppercase tracking-[0.16em] transition-colors ${
            selected
              ? "border-transparent text-white"
              : "border-white/10 bg-white/[0.03] text-white/35"
          }`}
          style={
            selected
              ? { background: `${universe.accent}33`, borderColor: `${universe.accent}88` }
              : undefined
          }
        >
          {selected && <CheckGlyph className="h-3 w-3" />}
          {selected ? "Selected" : "Select"}
        </span>
      </span>

      <span className="relative mt-5 block">
        <span className="font-display text-xl font-extrabold uppercase tracking-[0.04em] text-white">
          {universe.name}
        </span>
        <span className="mt-1.5 block text-sm leading-relaxed text-white/45">
          {universe.tagline}
        </span>
      </span>

      <span className="relative mt-4 flex flex-wrap gap-1.5">
        {universe.id === "multiverse"
          ? UNIVERSES.map((entry) => (
              <span
                key={entry.id}
                className="rounded-md border px-2 py-0.5 text-[0.58rem] font-semibold tracking-[0.08em] uppercase"
                style={{
                  borderColor: `${entry.accent}44`,
                  color: `${entry.accent2}`,
                  background: `${entry.accent}14`,
                }}
              >
                {entry.name}
              </span>
            ))
          : universe.roles.slice(0, 4).map((role) => (
              <span
                key={role}
                className="rounded-md border border-white/8 bg-white/[0.03] px-2 py-0.5 text-[0.58rem] font-semibold tracking-[0.08em] text-white/40 uppercase"
              >
                {role}
              </span>
            ))}
      </span>
    </button>
  );
}

function UniverseDetail({ universe }: { universe: Universe }) {
  const isMultiverse = universe.id === "multiverse";

  return (
    <aside
      className="relative overflow-hidden rounded-3xl border border-white/10 p-7 sm:p-8"
      style={{
        backgroundImage: `linear-gradient(150deg, ${universe.accent}26 0%, rgba(255,255,255,0.02) 48%, ${universe.accent2}14 100%)`,
      }}
    >
      <div
        className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full blur-[70px]"
        style={{ background: universe.accent }}
      />

      <div className="relative flex items-start justify-between gap-4">
        <div>
          <Pill tone="cyan">{universe.tagline}</Pill>
          <h3 className="mt-4 font-display text-3xl font-extrabold uppercase tracking-[0.02em] text-white">
            {universe.name}
          </h3>
        </div>
        <div
          className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-white/12"
          style={{ background: `${universe.accent}2e`, color: universe.accent2 }}
        >
          <CrosshairGlyph className="h-7 w-7" />
        </div>
      </div>

      <p className="relative mt-4 text-sm leading-relaxed text-white/60">
        {universe.description}
      </p>

      <div className="relative mt-7">
        <p className="font-display text-[0.62rem] font-bold tracking-[0.28em] text-white/35 uppercase">
          {isMultiverse ? "Universes in the pool" : "Roles in the pool"}
        </p>

        {isMultiverse ? (
          <ul className="mt-3 space-y-2">
            {UNIVERSES.map((entry) => (
              <li
                key={entry.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-white/8 bg-white/[0.03] px-3.5 py-2.5"
              >
                <span className="flex items-center gap-2.5 text-sm font-semibold text-white/75">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ background: entry.accent }}
                  />
                  {entry.name}
                </span>
                <span className="font-display text-[0.6rem] font-bold tracking-[0.16em] text-white/30 uppercase">
                  {entry.roles.length} roles
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <ul className="mt-3 flex flex-wrap gap-2">
            {universe.roles.map((role) => (
              <li
                key={role}
                className="rounded-lg border border-white/10 bg-white/[0.045] px-3 py-1.5 text-xs font-semibold tracking-[0.06em] text-white/70"
              >
                {role}
              </li>
            ))}
          </ul>
        )}
      </div>

      <p className="relative mt-7 text-xs text-white/35">
        {getUniverseRosterSummary(universe.id)}
      </p>
    </aside>
  );
}
