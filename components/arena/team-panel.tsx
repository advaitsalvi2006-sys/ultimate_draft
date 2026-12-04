"use client";

import { getCharacter, overallRating } from "@/lib/characters";
import type { DraftPlayerState, TeamSlot } from "@/lib/draft-engine";

function SlotCard({
  slot,
  accent,
  accent2,
  assignable,
  onSelect,
}: {
  slot: TeamSlot;
  accent: string;
  accent2: string;
  assignable: boolean;
  onSelect: (slotId: string) => void;
}) {
  const character = getCharacter(slot.characterId);

  if (character) {
    return (
      <div
        className="rounded-2xl border border-white/8 bg-white/[0.035] px-3.5 py-3"
        style={{ borderColor: `${accent}33` }}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="font-display text-[0.6rem] font-bold uppercase tracking-[0.18em] text-white/40">
            {slot.label}
          </span>
          <span
            className={`rounded-full border px-1.5 py-0.5 text-[0.5rem] font-bold uppercase tracking-[0.14em] ${
              character.category === "hero"
                ? "border-cyan-300/30 bg-cyan-300/10 text-cyan-200"
                : "border-rose-400/30 bg-rose-500/10 text-rose-200"
            }`}
          >
            {character.category === "hero" ? "Hero" : "Villain"}
          </span>
        </div>

        <p className="mt-1.5 truncate font-display text-base font-extrabold uppercase tracking-[0.04em] text-white">
          {character.name}
        </p>

        <div className="mt-2 flex items-center justify-between gap-2">
          <span className="text-[0.62rem] text-white/35">{character.form ?? character.universe}</span>
          <span className="font-mono text-xs font-bold" style={{ color: accent2 }}>
            {overallRating(character.stats).toLocaleString()}
          </span>
        </div>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => onSelect(slot.id)}
      disabled={!assignable}
      className={`group w-full rounded-2xl border px-3.5 py-3 text-left transition-all duration-300 ${
        assignable
          ? "cursor-pointer border-dashed hover:-translate-y-0.5"
          : "cursor-not-allowed border-dashed border-white/8 bg-white/[0.015] opacity-70"
      }`}
      style={
        assignable
          ? {
              borderColor: `${accent}88`,
              background: `${accent}14`,
              boxShadow: `0 14px 34px -24px ${accent}`,
            }
          : undefined
      }
    >
      <span className="flex items-center justify-between gap-2">
        <span className="font-display text-[0.6rem] font-bold uppercase tracking-[0.18em] text-white/40">
          {slot.label}
        </span>
        <span
          className="text-[0.55rem] font-bold uppercase tracking-[0.16em]"
          style={{ color: assignable ? accent2 : "rgba(255,255,255,0.22)" }}
        >
          {assignable ? "Place" : "Open"}
        </span>
      </span>

      <span className="mt-1.5 block truncate font-display text-sm font-extrabold uppercase tracking-[0.06em] text-white/25">
        Empty slot
      </span>
    </button>
  );
}

export function TeamPanel({
  player,
  seat,
  accent,
  accent2,
  active,
  assignableSlotIds,
  onSelectSlot,
}: {
  player: DraftPlayerState;
  seat: string;
  accent: string;
  accent2: string;
  active: boolean;
  assignableSlotIds: string[];
  onSelectSlot: (slotId: string) => void;
}) {
  const filled = player.slots.filter((slot) => slot.characterId).length;

  return (
    <section
      className={`relative overflow-hidden rounded-[1.75rem] border bg-linear-to-b from-white/[0.05] to-transparent p-5 transition-all duration-400 sm:p-6 ${
        active ? "border-white/25" : "border-white/10"
      }`}
      style={active ? { boxShadow: `0 30px 80px -46px ${accent}` } : undefined}
    >
      {active && (
        <span
          className="pointer-events-none absolute inset-x-0 top-0 h-px"
          style={{
            background: `linear-gradient(90deg, transparent, ${accent2}, transparent)`,
          }}
        />
      )}

      <header className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p
            className="font-display text-[0.6rem] font-bold uppercase tracking-[0.28em]"
            style={{ color: accent2 }}
          >
            {seat}
          </p>
          <h3 className="mt-1.5 truncate font-display text-2xl font-extrabold uppercase tracking-[0.02em] text-white">
            {player.name}
          </h3>
        </div>

        {active && (
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-amber-300/35 bg-amber-300/10 px-2.5 py-1 text-[0.55rem] font-bold uppercase tracking-[0.16em] text-amber-200">
            <span className="h-1.5 w-1.5 animate-breathe rounded-full bg-amber-300" />
            On turn
          </span>
        )}
      </header>

      <div className="mt-4 flex items-center justify-between gap-3 text-[0.62rem]">
        <span className="font-display font-bold uppercase tracking-[0.18em] text-white/35">
          Roster {filled}/{player.slots.length}
        </span>
        <span className="font-display font-bold uppercase tracking-[0.18em] text-white/35">
          {player.passesRemaining} pass{player.passesRemaining === 1 ? "" : "es"}
        </span>
      </div>

      <div className="mt-2 h-1 overflow-hidden rounded-full bg-white/8">
        <div
          className="h-full rounded-full transition-[width] duration-500"
          style={{
            width: `${(filled / Math.max(1, player.slots.length)) * 100}%`,
            background: `linear-gradient(90deg, ${accent}, ${accent2})`,
          }}
        />
      </div>

      <div className="mt-5 space-y-2.5">
        {player.slots.map((slot) => (
          <SlotCard
            key={slot.id}
            slot={slot}
            accent={accent}
            accent2={accent2}
            assignable={assignableSlotIds.includes(slot.id)}
            onSelect={onSelectSlot}
          />
        ))}
      </div>
    </section>
  );
}
