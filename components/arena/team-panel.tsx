"use client";

import { CheckGlyph } from "@/components/ui/glyphs";
import { getCharacter, overallRating } from "@/lib/characters";
import type { DraftPlayerState, TeamSlot } from "@/lib/draft-engine";
import { UNIVERSE_MAP } from "@/lib/universes";

function initialsFor(name: string): string {
  const parts = name.split(/[\s-]+/).filter(Boolean);

  if (parts.length === 0) return "??";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();

  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function readableAccent(accent: string): string {
  return accent === "#22d3ee" ? "#0e7490" : accent;
}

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
  const accentText = readableAccent(accent);

  if (character) {
    const universeName = UNIVERSE_MAP[character.universe].name;
    const meta = character.form
      ? `${universeName} · ${character.form}`
      : universeName;

    return (
      <div
        className="flex items-center gap-3 rounded-2xl border border-ink-on-bright/10 bg-white/75 px-3 py-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]"
        style={{ borderColor: `${accent}38` }}
        title={`${slot.label}: ${character.name}`}
      >
        <span
          aria-hidden="true"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/60 font-display text-sm font-extrabold text-white shadow-[0_12px_26px_-16px_rgba(18,23,51,0.8)]"
          style={{
            background: `linear-gradient(135deg, ${accent}, ${accent2})`,
          }}
        >
          {initialsFor(character.name)}
        </span>

        <span className="min-w-0 flex-1">
          <span className="flex items-center justify-between gap-2">
            <span className="truncate font-display text-[0.6rem] font-bold uppercase tracking-[0.16em] text-ink-on-bright/45">
              {slot.label}
            </span>
            <span
              className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-1.5 py-0.5 text-[0.5rem] font-bold uppercase tracking-[0.12em] ${
                character.category === "hero"
                  ? "border-cyan-700/20 bg-cyan-50 text-cyan-950"
                  : "border-rose-600/20 bg-rose-50 text-rose-950"
              }`}
            >
              <CheckGlyph className="h-2.5 w-2.5" />
              {character.category === "hero" ? "Hero" : "Villain"}
            </span>
          </span>

          <span className="mt-0.5 block truncate font-display text-base font-extrabold uppercase tracking-[0.04em] text-ink-on-bright">
            {character.name}
          </span>
          <span className="mt-0.5 block truncate text-[0.66rem] text-ink-on-bright/50">
            {meta}
          </span>
        </span>

        <span className="shrink-0 text-right">
          <span className="block font-display text-[0.5rem] font-bold uppercase tracking-[0.16em] text-ink-on-bright/40">
            OVR
          </span>
          <span
            className="block font-mono text-sm font-bold leading-none"
            style={{ color: accentText }}
          >
            {overallRating(character.stats).toLocaleString()}
          </span>
        </span>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => onSelect(slot.id)}
      disabled={!assignable}
      aria-label={
        assignable
          ? `Place revealed character in ${slot.label}`
          : `${slot.label} slot is open but not available to place into right now`
      }
      className={`group flex min-h-[4.35rem] w-full items-center gap-3 rounded-2xl border border-dashed px-3 py-3 text-left transition-all duration-300 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-cyan-300/70 ${
        assignable
          ? "cursor-pointer hover:-translate-y-0.5"
          : "cursor-not-allowed border-ink-on-bright/12 bg-white/35"
      }`}
      style={
        assignable
          ? {
              borderColor: `${accent}99`,
              background: `${accent}17`,
              boxShadow: `0 16px 36px -26px ${accent}`,
            }
          : undefined
      }
    >
      <span
        aria-hidden="true"
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border font-display text-sm font-extrabold transition-transform duration-300 group-hover:scale-105 ${
          assignable
            ? "border-white/70 text-white"
            : "border-ink-on-bright/10 bg-white/50 text-ink-on-bright/30"
        }`}
        style={
          assignable
            ? {
                background: `linear-gradient(135deg, ${accent}, ${accent2})`,
              }
            : undefined
        }
      >
        {assignable ? "+" : "—"}
      </span>

      <span className="min-w-0 flex-1">
        <span className="flex items-center justify-between gap-2">
          <span className="truncate font-display text-[0.6rem] font-bold uppercase tracking-[0.16em] text-ink-on-bright/45">
            {slot.label}
          </span>
          <span
            className="shrink-0 font-display text-[0.56rem] font-bold uppercase tracking-[0.14em]"
            style={{ color: assignable ? accentText : "rgba(18,23,51,0.35)" }}
          >
            {assignable ? "Place here" : "Open"}
          </span>
        </span>
        <span
          className={`mt-0.5 block truncate font-display text-sm font-extrabold uppercase tracking-[0.06em] ${
            assignable ? "text-ink-on-bright" : "text-ink-on-bright/35"
          }`}
        >
          Empty slot
        </span>
        <span className="mt-0.5 block truncate text-[0.66rem] text-ink-on-bright/45">
          {assignable
            ? "Tap to place the revealed character"
            : "Waiting for the active turn"}
        </span>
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
  className = "",
}: {
  player: DraftPlayerState;
  seat: string;
  accent: string;
  accent2: string;
  active: boolean;
  assignableSlotIds: string[];
  onSelectSlot: (slotId: string) => void;
  className?: string;
}) {
  const filled = player.slots.filter((slot) => slot.characterId).length;
  const remaining = player.slots.length - filled;
  const percent =
    player.slots.length === 0
      ? 0
      : Math.round((filled / player.slots.length) * 100);
  const accentText = readableAccent(accent);

  return (
    <section
      aria-label={`${player.name} team panel`}
      data-active={active ? "true" : "false"}
      className={`surface-bright relative overflow-hidden rounded-[1.75rem] p-4 transition-all duration-500 sm:p-5 ${className}`}
      style={{
        borderColor: active ? `${accent}8c` : "rgba(255,255,255,0.72)",
        boxShadow: active
          ? `0 34px 84px -42px rgba(3,8,31,0.9), 0 26px 64px -40px ${accent}`
          : undefined,
      }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            "radial-gradient(rgba(18,23,51,0.2) 1px, transparent 1.3px)",
          backgroundSize: "16px 16px",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 -top-16 h-44 w-44 rounded-full blur-[56px]"
        style={{ background: `${accent}2e` }}
      />

      {active && (
        <span
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-1"
          style={{
            background: `linear-gradient(90deg, transparent, ${accent}, ${accent2}, transparent)`,
          }}
        />
      )}

      <header className="relative flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="flex items-center gap-1.5 font-display text-[0.6rem] font-bold uppercase tracking-[0.24em] text-ink-on-bright/45">
            <span
              aria-hidden="true"
              className="h-2 w-2 rounded-full"
              style={{ background: accent }}
            />
            {seat}
          </p>
          <h3 className="mt-1 truncate font-display text-2xl font-extrabold uppercase tracking-[0.02em] text-ink-on-bright">
            {player.name}
          </h3>
        </div>

        {active ? (
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-amber-600/25 bg-amber-50 px-2.5 py-1 text-[0.55rem] font-bold uppercase tracking-[0.14em] text-amber-950">
            <span className="h-1.5 w-1.5 animate-breathe rounded-full bg-amber-500" />
            On turn
          </span>
        ) : (
          <span className="inline-flex shrink-0 items-center rounded-full border border-ink-on-bright/10 bg-white/60 px-2.5 py-1 text-[0.55rem] font-bold uppercase tracking-[0.14em] text-ink-on-bright/45">
            {remaining} left
          </span>
        )}
      </header>

      <div className="relative mt-4 flex flex-wrap gap-1.5">
        <span className="inline-flex items-center rounded-full border border-ink-on-bright/10 bg-white/65 px-2.5 py-1 font-display text-[0.56rem] font-bold uppercase tracking-[0.13em] text-ink-on-bright/60">
          Roster {filled}/{player.slots.length}
        </span>
        <span
          className="inline-flex items-center rounded-full border px-2.5 py-1 font-display text-[0.56rem] font-bold uppercase tracking-[0.13em]"
          style={{
            borderColor: `${accent}33`,
            background: `${accent}12`,
            color: accentText,
          }}
        >
          {player.passesRemaining} pass{player.passesRemaining === 1 ? "" : "es"}
        </span>
        <span className="inline-flex items-center rounded-full border border-ink-on-bright/10 bg-white/65 px-2.5 py-1 font-display text-[0.56rem] font-bold uppercase tracking-[0.13em] text-ink-on-bright/60">
          {percent}% filled
        </span>
      </div>

      <div
        className="relative mt-3 h-1.5 overflow-hidden rounded-full bg-ink-on-bright/10"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={player.slots.length}
        aria-valuenow={filled}
        aria-label={`${player.name} roster progress`}
      >
        <div
          className="h-full rounded-full transition-[width] duration-500"
          style={{
            width: `${percent}%`,
            background: `linear-gradient(90deg, ${accent}, ${accent2})`,
          }}
        />
      </div>

      <div className="relative mt-4 space-y-2.5">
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
