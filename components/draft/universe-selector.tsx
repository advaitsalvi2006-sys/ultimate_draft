"use client";

import { UniverseArtwork } from "@/components/home/universe-artwork";
import { useDraftSetup } from "@/components/draft/draft-setup-context";
import {
  BoltGlyph,
  BubblesGlyph,
  CheckGlyph,
  ClapperGlyph,
  LayersGlyph,
  PadGlyph,
  ShieldGlyph,
  SparkGlyph,
} from "@/components/ui/glyphs";
import { getUniverseStats } from "@/lib/catalog/stats";
import {
  SELECTABLE_UNIVERSES,
  UNIVERSES,
  universeRequiresFranchise,
  type Universe,
} from "@/lib/universes";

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
    <section aria-labelledby="universe-step-heading" className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-display text-[0.66rem] font-bold uppercase tracking-[0.28em] text-brand-cyan-soft">
            Step 01 · Universe
          </p>
          <h2
            id="universe-step-heading"
            className="mt-1.5 font-display text-2xl font-extrabold uppercase tracking-[0.03em] text-white sm:text-3xl"
          >
            Choose your world
          </h2>
        </div>
        <p className="max-w-xl text-sm leading-relaxed text-ink-muted">
          Pick one universe or draft across all six with Multiverse. Your choice
          sets the characters, roles and pool for this board.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.55fr_0.85fr] lg:items-start">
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
    </section>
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
  const stats = getUniverseStats(universe.id);
  const multiverse = universe.id === "multiverse";
  const poolSummary = multiverse
    ? `${UNIVERSES.length} universes · ${stats.runtimeCount} runtime`
    : `${universe.roles.length} roles · ${stats.runtimeCount} runtime`;

  return (
    <article
      className={`group relative rounded-[1.85rem] transition-all duration-500 focus-within:ring-4 focus-within:ring-cyan-300/85 focus-within:ring-offset-4 focus-within:ring-offset-[#0a1128] ${
        multiverse ? "sm:col-span-2 xl:col-span-3" : ""
      } ${
        selected
          ? "surface-bright -translate-y-1 ring-2 ring-brand-violet/80 shadow-[0_32px_80px_-34px_rgba(124,77,255,0.9),0_18px_44px_-30px_rgba(3,8,31,0.7)]"
          : "surface-bright hover:-translate-y-1 hover:ring-2 hover:ring-cyan-300/60 hover:shadow-[0_30px_70px_-32px_rgba(61,125,255,0.7)]"
      }`}
    >
      <button
        type="button"
        onClick={onSelect}
        aria-pressed={selected}
        className={`group/button relative flex h-full w-full overflow-hidden rounded-[1.85rem] text-left focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50 ${
          multiverse ? "flex-col sm:grid sm:grid-cols-[1.05fr_0.95fr]" : "flex-col"
        }`}
      >
        {selected && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 z-30 h-1"
            style={{
              background: `linear-gradient(90deg, ${universe.accent}, ${universe.accent2}, transparent)`,
            }}
          />
        )}

        <span
          className={`relative block shrink-0 ${
            multiverse ? "h-40 sm:h-auto sm:min-h-48" : "h-36"
          }`}
        >
          <UniverseArtwork
            universe={universe}
            className={`h-full w-full ${
              multiverse
                ? "rounded-t-[1.8rem] sm:rounded-l-[1.8rem] sm:rounded-r-none"
                : "rounded-t-[1.8rem]"
            }`}
          />

          <span
            className={`absolute right-3 top-3 z-20 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-[0.58rem] font-bold uppercase tracking-[0.16em] backdrop-blur-md transition-colors ${
              selected
                ? "border-white bg-white text-[#4b29c9] shadow-[0_10px_24px_-14px_rgba(3,8,31,0.8)]"
                : "border-white/30 bg-[#081026]/60 text-white group-hover/button:border-white/55 group-hover/button:bg-[#081026]/80"
            }`}
          >
            {selected && <CheckGlyph className="h-3 w-3" />}
            {selected ? "Selected" : "Select"}
          </span>
        </span>

        <span
          className={`flex flex-1 flex-col ${
            multiverse ? "p-5 sm:py-6 sm:pr-6" : "p-4 pb-5"
          }`}
        >
          <span className="flex items-start justify-between gap-3">
            <span className="min-w-0">
              <span className="block font-display text-[1.45rem] font-extrabold uppercase leading-[1.05] tracking-[0.035em] text-ink-on-bright sm:text-[1.55rem]">
                {universe.name}
              </span>
              <span className="mt-1 block text-[0.66rem] font-bold uppercase tracking-[0.13em] text-ink-on-bright/50">
                {universe.tagline}
              </span>
            </span>

            <span
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/60 text-white shadow-[0_12px_26px_-16px_rgba(18,23,51,0.8)]"
              style={{
                background: `linear-gradient(135deg, ${universe.accent}, ${universe.accent2})`,
              }}
            >
              <Glyph className="h-5 w-5" />
            </span>
          </span>

          <span className="mt-2.5 line-clamp-2 block text-[0.82rem] leading-relaxed text-ink-on-bright/65">
            {universe.description}
          </span>

          <span className="mt-auto flex flex-wrap gap-2 pt-4">
            <span className="rounded-full border border-ink-on-bright/10 bg-white/65 px-2.5 py-1 text-[0.58rem] font-bold uppercase tracking-[0.1em] text-ink-on-bright/65">
              {poolSummary}
            </span>
            <span className="rounded-full border border-ink-on-bright/10 bg-white/65 px-2.5 py-1 text-[0.58rem] font-bold uppercase tracking-[0.1em] text-ink-on-bright/65">
              {stats.canonicalCount} canonical
            </span>
          </span>
        </span>
      </button>
    </article>
  );
}

function UniverseDetail({ universe }: { universe: Universe }) {
  const Glyph = GLYPHS[universe.glyph];
  const stats = getUniverseStats(universe.id);
  const multiverse = universe.id === "multiverse";
  const requiresFranchise = universeRequiresFranchise(universe.id);

  const nextCopy = multiverse
    ? "Multiverse always drafts across all six universes together. Continue to choose how the draft runs."
    : requiresFranchise
      ? `Pick one ${universe.name} franchise or its full universe union on the next step.`
      : `${universe.name} drafts from its whole universe pool. Continue to choose the format.`;

  return (
    <aside
      aria-label={`Selected universe: ${universe.name}`}
      className="surface-bright relative overflow-hidden rounded-[2rem] p-6 sm:p-7 lg:sticky lg:top-24"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-25"
        style={{
          backgroundImage:
            "radial-gradient(rgba(18,23,51,0.22) 1px, transparent 1.3px)",
          backgroundSize: "16px 16px",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 -top-16 h-52 w-52 rounded-full blur-[62px]"
        style={{ background: `${universe.accent}38` }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-20 -left-14 h-48 w-48 rounded-full blur-[62px]"
        style={{ background: `${universe.accent2}2e` }}
      />

      <div className="relative flex items-center justify-between gap-3">
        <span className="font-display text-[0.62rem] font-bold uppercase tracking-[0.24em] text-ink-on-bright/45">
          Selected universe
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-600/15 bg-emerald-50/90 px-2.5 py-1 text-[0.58rem] font-bold uppercase tracking-[0.14em] text-emerald-800">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          Active
        </span>
      </div>

      <div className="relative mt-5 flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h3 className="font-display text-3xl font-extrabold uppercase leading-none tracking-[0.02em] text-ink-on-bright sm:text-[2.1rem]">
            {universe.name}
          </h3>
          <p className="mt-2 text-[0.68rem] font-bold uppercase leading-relaxed tracking-[0.14em] text-[#5b36d6]">
            {universe.tagline}
          </p>
        </div>
        <div
          className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-white/60 text-white shadow-[0_18px_38px_-20px_rgba(18,23,51,0.85)]"
          style={{
            background: `linear-gradient(135deg, ${universe.accent}, ${universe.accent2})`,
          }}
        >
          <Glyph className="h-7 w-7" />
        </div>
      </div>

      <p className="relative mt-4 text-sm leading-relaxed text-ink-on-bright/70">
        {universe.description}
      </p>

      <dl className="relative mt-5 grid grid-cols-3 gap-2">
        {[
          { label: "Canonical", value: stats.canonicalCount },
          { label: "Variants", value: stats.variantCount },
          { label: "Runtime", value: stats.runtimeCount },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-2xl border border-ink-on-bright/10 bg-white/65 px-3 py-2.5"
          >
            <dt className="font-display text-[0.55rem] font-bold uppercase tracking-[0.16em] text-ink-on-bright/50">
              {item.label}
            </dt>
            <dd className="mt-0.5 font-display text-2xl font-extrabold leading-none text-ink-on-bright">
              {item.value}
            </dd>
          </div>
        ))}
      </dl>
      <p className="relative mt-2.5 text-[0.66rem] leading-relaxed text-ink-on-bright/50">
        Canonical counts list original roster entries only. Runtime adds
        synthetic variants available for drafting.
      </p>

      <div className="relative mt-5">
        <p className="font-display text-[0.6rem] font-bold uppercase tracking-[0.22em] text-ink-on-bright/45">
          {multiverse ? "Included universes" : "Roles in the pool"}
        </p>

        {multiverse ? (
          <ul className="mt-3 space-y-2">
            {UNIVERSES.map((entry) => (
              <li
                key={entry.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-ink-on-bright/10 bg-white/60 px-3 py-2 text-xs font-semibold text-ink-on-bright/75"
              >
                <span className="flex min-w-0 items-center gap-2">
                  <span
                    className="h-2 w-2 shrink-0 rounded-full"
                    style={{ background: entry.accent }}
                  />
                  <span className="truncate">{entry.name}</span>
                </span>
                <span className="shrink-0 font-display text-[0.55rem] font-bold uppercase tracking-[0.08em] text-ink-on-bright/45">
                  {getUniverseStats(entry.id).runtimeCount} runtime
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <ul className="mt-3 flex flex-wrap gap-1.5">
            {universe.roles.map((role) => (
              <li
                key={role}
                className="rounded-lg border border-ink-on-bright/10 bg-white/65 px-2.5 py-1.5 text-[0.68rem] font-semibold tracking-[0.04em] text-ink-on-bright/75"
              >
                {role}
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="relative mt-6 rounded-2xl border border-[#5b36d6]/15 bg-[#5b36d6]/[0.06] px-4 py-3.5">
        <p className="font-display text-[0.6rem] font-bold uppercase tracking-[0.2em] text-[#5b36d6]">
          {requiresFranchise
            ? "Next: choose a franchise"
            : "Next: choose a game mode"}
        </p>
        <p className="mt-1.5 text-xs leading-relaxed text-ink-on-bright/65">
          {nextCopy}
        </p>
      </div>
    </aside>
  );
}
