"use client";

import Link from "next/link";
import { useState } from "react";

import { UniverseArtwork } from "@/components/home/universe-artwork";
import {
  ArrowGlyph,
  CheckGlyph,
  CrosshairGlyph,
  LayersGlyph,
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
    <section id="universes" className="relative overflow-hidden py-16 sm:py-20 lg:py-24">
      <div
        className="pointer-events-none absolute inset-0 -z-20"
        style={{
          backgroundImage:
            "radial-gradient(ellipse 66% 55% at 12% 12%, rgba(61,125,255,0.22), transparent 64%), radial-gradient(ellipse 58% 50% at 88% 30%, rgba(124,77,255,0.25), transparent 62%), linear-gradient(180deg, rgba(7,14,40,0.15) 0%, rgba(16,27,70,0.55) 45%, rgba(7,14,40,0.15) 100%)",
        }}
      />
      <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-px bg-linear-to-r from-transparent via-brand-cyan/45 to-transparent" />
      <div className="pointer-events-none absolute -left-28 top-20 -z-10 h-72 w-72 rounded-full bg-brand-blue/20 blur-[110px]" />
      <div className="pointer-events-none absolute -right-24 bottom-36 -z-10 h-80 w-80 rounded-full bg-brand-pink/15 blur-[120px]" />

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

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {SELECTABLE_UNIVERSES.map((universe) => (
            <UniverseCard
              key={universe.id}
              universe={universe}
              active={universe.id === activeId}
              onSelect={() => setActiveId(universe.id)}
            />
          ))}
        </div>

        <div className="mt-6 grid gap-5 lg:grid-cols-[1.25fr_1fr]">
          <div className="surface-panel relative overflow-hidden rounded-[2rem] p-6 sm:p-9">
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                backgroundImage: `linear-gradient(140deg, ${active.accent}52 0%, rgba(15,28,78,0.56) 44%, ${active.accent2}3d 100%)`,
              }}
            />
            <span className="pointer-events-none absolute -bottom-10 right-3 font-display text-[8.5rem] font-black uppercase leading-none tracking-[-0.08em] text-white/[0.055] sm:text-[10rem]">
              {active.short}
            </span>
            <div className="pointer-events-none absolute -right-12 -top-12 h-56 w-56 rounded-full border border-white/10" />
            <div className="pointer-events-none absolute -right-6 -top-6 h-40 w-40 rounded-full border border-white/10" />
            <div
              className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full opacity-70 blur-[70px]"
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
                className="flex h-[4.5rem] w-[4.5rem] items-center justify-center rounded-[1.4rem] border text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.28)] sm:h-20 sm:w-20"
                style={{
                  background: `linear-gradient(135deg, ${active.accent}dc, ${active.accent2}bb)`,
                  borderColor: "rgba(255,255,255,0.28)",
                }}
              >
                <CrosshairGlyph className="h-9 w-9" />
              </div>
            </div>

            <p className="relative mt-5 max-w-xl text-base leading-relaxed text-white/80">
              {active.description}
            </p>

            <div className="relative mt-7">
              <p className="font-display text-[0.68rem] font-bold tracking-[0.28em] text-white/55 uppercase">
                {active.id === "multiverse" ? "Universes included" : "Role slots"}
              </p>
              <ul className="mt-3 flex flex-wrap gap-2">
                {active.id === "multiverse"
                  ? UNIVERSES.map((universe) => (
                      <li
                        key={universe.id}
                        className="rounded-lg border px-3 py-1.5 text-xs font-semibold tracking-[0.06em] text-white backdrop-blur-sm"
                        style={{
                          borderColor: `${universe.accent}80`,
                          background: `${universe.accent}30`,
                        }}
                      >
                        {universe.name}
                      </li>
                    ))
                  : active.roles.map((role) => (
                      <li
                        key={role}
                        className="rounded-lg border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold tracking-[0.06em] text-white backdrop-blur-sm"
                      >
                        {role}
                      </li>
                    ))}
              </ul>
            </div>

            <div className="relative mt-7 flex flex-wrap items-center gap-3">
              <Link
                href={universeDraftHref(active.id)}
                className="button-primary group relative inline-flex min-h-12 items-center gap-2.5 overflow-hidden rounded-full px-6 text-sm font-bold tracking-[0.1em] uppercase transition-all duration-300 hover:-translate-y-0.5 hover:brightness-110"
              >
                <span className="pointer-events-none absolute inset-0 -translate-x-full bg-linear-to-r from-transparent via-white/35 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
                <span className="relative z-10">
                  {universeRequiresFranchise(active.id)
                    ? `Choose a franchise in ${active.name}`
                    : `Set up a draft in ${active.name}`}
                </span>
                <ArrowGlyph className="relative z-10 h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
              <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white/80 backdrop-blur-sm">
                {universeRosters[active.id]}
              </span>
            </div>
          </div>

          <div className="surface-bright relative overflow-hidden rounded-[2rem] p-7 sm:p-9">
            <div
              className="pointer-events-none absolute inset-0 opacity-35"
              style={{
                backgroundImage:
                  "radial-gradient(rgba(18,23,51,0.16) 1px, transparent 1.3px)",
                backgroundSize: "16px 16px",
              }}
            />
            <div className="pointer-events-none absolute -right-14 -top-14 h-48 w-48 rounded-full bg-brand-amber/30 blur-[55px]" />
            <div className="pointer-events-none absolute -bottom-16 -left-12 h-40 w-40 rounded-full bg-brand-violet/20 blur-[55px]" />
            <div className="relative flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-ink-on-bright text-white">
                <LayersGlyph className="h-5 w-5" />
              </span>
              <span className="font-display text-[0.68rem] font-bold tracking-[0.28em] text-ink-on-bright/65 uppercase">
                What you get
              </span>
            </div>

            <ul className="relative mt-6 space-y-4">
              {[
                "Characters rated across eight battle statistics",
                "A blind character pool with limited passes to reroll",
                "Role assignments that change each fighter's battle score",
                "Saved results, winner declaration and instant rematches",
              ].map((item, index) => (
                <li
                  key={item}
                  className="flex items-start gap-3 rounded-2xl border border-ink-on-bright/10 bg-white/60 px-4 py-3"
                >
                  <span
                    className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg font-display text-[0.68rem] font-extrabold text-white"
                    style={{
                      background: `linear-gradient(135deg, ${active.accent}, ${active.accent2})`,
                    }}
                  >
                    {index + 1}
                  </span>
                  <span className="text-sm font-semibold leading-relaxed text-ink-on-bright/75">
                    {item}
                  </span>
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
  active,
  onSelect,
}: {
  universe: Universe;
  active: boolean;
  onSelect: () => void;
}) {
  const multiverse = universe.id === "multiverse";

  return (
    <article
      className={`surface-bright group relative flex flex-col overflow-hidden rounded-[1.85rem] p-2.5 transition-all duration-500 ${
        multiverse ? "sm:col-span-2 lg:col-span-2" : ""
      } ${
        active
          ? "-translate-y-2 ring-2 ring-brand-violet/75 shadow-[0_32px_85px_-32px_rgba(124,77,255,0.92),0_18px_40px_-26px_rgba(3,8,31,0.6)]"
          : "hover:-translate-y-1.5 hover:ring-2 hover:ring-brand-cyan/55 hover:shadow-[0_28px_70px_-32px_rgba(61,125,255,0.7)]"
      }`}
    >
      <button
        type="button"
        onClick={onSelect}
        aria-pressed={active}
        className="group/button relative flex w-full flex-col text-left"
      >
        <span className="relative block">
          <UniverseArtwork
            universe={universe}
            className={`w-full rounded-[1.45rem] ${multiverse ? "h-40 sm:h-44" : "h-36 sm:h-40"}`}
          />
          <span
            className={`absolute right-3 top-3 z-20 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-[0.58rem] font-bold tracking-[0.16em] uppercase backdrop-blur-md ${
              active
                ? "border-white bg-white text-[#4424b8] shadow-[0_10px_24px_-14px_rgba(3,8,31,0.8)]"
                : "border-white/30 bg-[#081026]/60 text-white"
            }`}
          >
            {active && <CheckGlyph className="h-3 w-3" />}
            {active ? "Selected" : "View"}
          </span>
        </span>

        <span className="block px-3 pb-2 pt-4">
          <span className="flex items-center justify-between gap-3">
            <span className="font-display text-[1.65rem] font-extrabold uppercase leading-none tracking-[0.035em] text-ink-on-bright sm:text-[1.8rem]">
              {universe.name}
            </span>
            <span
              className="h-2.5 w-2.5 shrink-0 rounded-full"
              style={{
                background: `linear-gradient(135deg, ${universe.accent}, ${universe.accent2})`,
                boxShadow: `0 0 14px ${universe.accent}`,
              }}
            />
          </span>
          <span className="mt-2 block text-[0.82rem] font-medium leading-relaxed text-ink-on-bright/65">
            {universe.tagline}
          </span>
        </span>
      </button>

      <div className="mt-auto flex items-center justify-between gap-3 border-t border-ink-on-bright/10 px-3 pb-1 pt-2">
        <Link
          href={universeDraftHref(universe.id)}
          className="group/link inline-flex min-h-11 items-center gap-2 text-[0.68rem] font-bold tracking-[0.12em] text-[#4b29c9] uppercase transition-colors hover:text-ink-on-bright"
        >
          {universeRequiresFranchise(universe.id)
            ? `Choose a franchise in ${universe.name}`
            : `Draft in ${universe.name}`}
          <ArrowGlyph className="h-3.5 w-3.5 transition-transform duration-300 group-hover/link:translate-x-1" />
        </Link>
        <span className="font-display text-[0.6rem] font-bold tracking-[0.2em] text-ink-on-bright/40 uppercase">
          {universe.short}
        </span>
      </div>
    </article>
  );
}
