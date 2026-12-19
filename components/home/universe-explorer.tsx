"use client";

import Link from "next/link";
import { useState } from "react";

import {
  ArrowGlyph,
  BoltGlyph,
  BubblesGlyph,
  ClapperGlyph,
  CrosshairGlyph,
  LayersGlyph,
  PadGlyph,
  ShieldGlyph,
  SparkGlyph,
} from "@/components/ui/glyphs";
import { Pill, SectionHeading } from "@/components/ui/primitives";
import {
  SELECTABLE_UNIVERSES,
  UNIVERSES,
  universeDraftHref,
  universeRequiresFranchise,
  type Universe,
  type UniverseId,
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

export function UniverseExplorer({
  universeRosters,
}: {
  universeRosters: Record<UniverseId, string>;
}) {
  const [activeId, setActiveId] = useState<UniverseId>("marvel");
  const active =
    SELECTABLE_UNIVERSES.find((universe) => universe.id === activeId) ??
    SELECTABLE_UNIVERSES[0];

  return (
    <section id="universes" className="relative py-24 sm:py-28">
      <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-px bg-linear-to-r from-transparent via-white/12 to-transparent" />

      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <SectionHeading
          eyebrow="Choose your world"
          title={
            <>
              Seven ways to
              <br />
              build a <span className="gradient-text">legend</span>
            </>
          }
          description="Choose a universe or open the Multiverse. Marvel, DC and the Multiverse draft from their full pools, while Anime, Cartoons, Movies and Video Games start with a franchise or full-universe union pick."
        />

        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {SELECTABLE_UNIVERSES.map((universe, index) => (
            <UniverseCard
              key={universe.id}
              universe={universe}
              index={index}
              active={universe.id === activeId}
              onSelect={() => setActiveId(universe.id)}
            />
          ))}
        </div>

        <div className="mt-6 grid gap-5 lg:grid-cols-[1.25fr_1fr]">
          <div
            className="relative overflow-hidden rounded-3xl border border-white/10 p-7 sm:p-9"
            style={{
              backgroundImage: `linear-gradient(140deg, ${active.accent}26 0%, rgba(255,255,255,0.02) 46%, ${active.accent2}1f 100%)`,
            }}
          >
            <div
              className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full blur-[70px]"
              style={{ background: active.accent }}
            />

            <div className="relative flex flex-wrap items-start justify-between gap-4">
              <div>
                <Pill tone="cyan">{active.tagline}</Pill>
                <h3 className="mt-4 font-display text-4xl font-extrabold uppercase tracking-[0.02em] text-white sm:text-5xl">
                  {active.name}
                </h3>
              </div>
              <div
                className="flex h-16 w-16 items-center justify-center rounded-2xl border border-white/12"
                style={{ background: `${active.accent}2e`, color: active.accent2 }}
              >
                <CrosshairGlyph className="h-8 w-8" />
              </div>
            </div>

            <p className="relative mt-5 max-w-xl text-base leading-relaxed text-white/60">
              {active.description}
            </p>

            <div className="relative mt-8">
              <p className="font-display text-[0.68rem] font-bold tracking-[0.28em] text-white/35 uppercase">
                {active.id === "multiverse" ? "Universes included" : "Role slots"}
              </p>
              <ul className="mt-3 flex flex-wrap gap-2">
                {active.id === "multiverse"
                  ? UNIVERSES.map((universe) => (
                      <li
                        key={universe.id}
                        className="rounded-lg border px-3 py-1.5 text-xs font-semibold tracking-[0.06em]"
                        style={{
                          borderColor: `${universe.accent}44`,
                          background: `${universe.accent}14`,
                          color: universe.accent2,
                        }}
                      >
                        {universe.name}
                      </li>
                    ))
                  : active.roles.map((role) => (
                      <li
                        key={role}
                        className="rounded-lg border border-white/10 bg-white/[0.045] px-3 py-1.5 text-xs font-semibold tracking-[0.06em] text-white/70"
                      >
                        {role}
                      </li>
                    ))}
              </ul>
            </div>

            <div className="relative mt-8 flex flex-wrap items-center gap-3">
              <Link
                href={universeDraftHref(active.id)}
                className="group inline-flex min-h-12 items-center gap-2.5 rounded-full bg-linear-to-r from-violet-500 via-indigo-500 to-cyan-400 px-6 text-sm font-bold tracking-[0.1em] text-white uppercase shadow-[0_16px_42px_-16px_rgba(139,92,246,0.85)] transition-all duration-300 hover:-translate-y-0.5"
              >
                {universeRequiresFranchise(active.id)
                  ? `Choose a franchise in ${active.name}`
                  : `Set up a draft in ${active.name}`}
                <ArrowGlyph className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
              <span className="text-xs text-white/35">
                {universeRosters[active.id]}
              </span>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-linear-to-b from-white/[0.05] to-transparent p-7 sm:p-9">
            <div className="flex items-center gap-2.5">
              <LayersGlyph className="h-5 w-5 text-cyan-300" />
              <span className="font-display text-[0.68rem] font-bold tracking-[0.28em] text-white/45 uppercase">
                What you get
              </span>
            </div>

            <ul className="mt-6 space-y-4">
              {[
                "Characters rated across eight battle statistics",
                "A blind character pool with limited passes to reroll",
                "Role assignments that change each fighter's battle score",
                "Saved results, winner declaration and instant rematches",
              ].map((item) => (
                <li key={item} className="flex gap-3">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-300 shadow-[0_0_10px_rgba(103,232,249,0.9)]" />
                  <span className="text-sm leading-relaxed text-white/60">{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

function UniverseCard({
  universe,
  index,
  active,
  onSelect,
}: {
  universe: Universe;
  index: number;
  active: boolean;
  onSelect: () => void;
}) {
  const Glyph = GLYPHS[universe.glyph];
  const multiverse = universe.id === "multiverse";

  return (
    <article
      className={`group relative overflow-hidden rounded-3xl border p-6 transition-all duration-500 hover:-translate-y-1.5 ${
        active
          ? "border-white/25 bg-white/[0.075] shadow-[0_28px_70px_-32px_rgba(0,0,0,0.95)]"
          : "border-white/10 bg-white/[0.03] hover:border-white/20 hover:bg-white/[0.055]"
      } ${multiverse ? "sm:col-span-2 lg:col-span-2" : ""}`}
      style={{ animationDelay: `${index * 70}ms` }}
    >
      <span
        className="pointer-events-none absolute -right-14 -top-14 h-44 w-44 rounded-full opacity-0 blur-[60px] transition-opacity duration-500 group-hover:opacity-100"
        style={{ background: universe.accent }}
      />

      {active && (
        <span
          className="pointer-events-none absolute inset-x-0 top-0 h-px"
          style={{
            background: `linear-gradient(90deg, transparent, ${universe.accent2}, transparent)`,
          }}
        />
      )}

      <button
        type="button"
        onClick={onSelect}
        aria-pressed={active}
        className="relative w-full text-left"
      >
        <span className="flex items-start justify-between">
          <span
            className="flex h-14 w-14 items-center justify-center rounded-2xl border transition-transform duration-500 group-hover:scale-110"
            style={{
              background: `linear-gradient(140deg, ${universe.accent}33, ${universe.accent2}1a)`,
              borderColor: `${universe.accent}55`,
              color: universe.accent2,
            }}
          >
            <Glyph className="h-7 w-7" />
          </span>

          <span
            className={`rounded-full border px-2.5 py-1 text-[0.58rem] font-bold tracking-[0.16em] uppercase ${
              active
                ? "border-cyan-300/40 bg-cyan-300/10 text-cyan-200"
                : "border-white/10 bg-white/[0.03] text-white/35"
            }`}
          >
            {active ? "Selected" : "View"}
          </span>
        </span>

        <span className="relative mt-6 block">
          <span className="font-display text-2xl font-extrabold uppercase tracking-[0.04em] text-white">
            {universe.name}
          </span>
          <span className="mt-2 block text-sm leading-relaxed text-white/45">
            {universe.tagline}
          </span>
        </span>
      </button>

      <Link
        href={universeDraftHref(universe.id)}
        className="relative mt-5 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-white/65 transition-colors hover:text-cyan-200"
      >
        {universeRequiresFranchise(universe.id)
          ? `Choose a franchise in ${universe.name}`
          : `Draft in ${universe.name}`}
        <ArrowGlyph className="h-3.5 w-3.5" />
      </Link>
    </article>
  );
}
