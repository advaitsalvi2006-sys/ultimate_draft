"use client";

import type { CSSProperties } from "react";

import { useDraftSetup } from "@/components/draft/draft-setup-context";
import {
  CheckGlyph,
  CpuGlyph,
  GlobeGlyph,
  TrophyGlyph,
  UsersGlyph,
} from "@/components/ui/glyphs";
import { universeRequiresFranchise } from "@/lib/draft-franchise";
import { DRAFT_MODES, type DraftMode } from "@/lib/draft-modes";

const GLYPHS = {
  users: UsersGlyph,
  cpu: CpuGlyph,
  globe: GlobeGlyph,
  trophy: TrophyGlyph,
} as const;

function getModePattern(index: number): CSSProperties {
  if (index % 3 === 0) {
    return {
      backgroundImage:
        "repeating-radial-gradient(circle at 84% 38%, transparent 0 13px, rgba(255,255,255,0.17) 13px 14px)",
    };
  }

  if (index % 3 === 1) {
    return {
      backgroundImage:
        "repeating-linear-gradient(115deg, transparent 0 16px, rgba(255,255,255,0.16) 16px 22px)",
    };
  }

  return {
    backgroundImage:
      "radial-gradient(rgba(255,255,255,0.26) 1.5px, transparent 1.8px)",
    backgroundSize: "14px 14px",
  };
}

export function ModeSelector() {
  const { setup, update } = useDraftSetup();
  const selectedMode =
    DRAFT_MODES.find(
      (mode) => mode.id === setup.mode && mode.status === "available",
    ) ?? DRAFT_MODES[0];
  const unavailableMode = DRAFT_MODES.find(
    (mode) => mode.id === setup.mode && mode.status !== "available",
  );
  const requiresFranchise = universeRequiresFranchise(setup.universe);
  const stepLabel = requiresFranchise ? "Step 03 · Mode" : "Step 02 · Mode";
  const availableCount = DRAFT_MODES.filter(
    (mode) => mode.status === "available",
  ).length;

  return (
    <section aria-labelledby="mode-step-heading" className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-display text-[0.66rem] font-bold uppercase tracking-[0.28em] text-brand-cyan-soft">
            {stepLabel}
          </p>
          <h2
            id="mode-step-heading"
            className="mt-1.5 font-display text-2xl font-extrabold uppercase tracking-[0.03em] text-white sm:text-3xl"
          >
            Choose how to draft
          </h2>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full border border-emerald-300/25 bg-emerald-400/10 px-3 py-1.5 text-[0.58rem] font-bold uppercase tracking-[0.12em] text-emerald-100">
            {availableCount} playable
          </span>
          <span className="rounded-full border border-white/12 bg-white/[0.04] px-3 py-1.5 text-[0.58rem] font-bold uppercase tracking-[0.12em] text-ink-muted">
            {DRAFT_MODES.length - availableCount} coming soon
          </span>
        </div>
      </div>

      {unavailableMode && (
        <div
          role="alert"
          className="rounded-2xl border border-amber-600/25 bg-amber-50/90 px-5 py-4 text-sm font-semibold text-amber-950"
        >
          {unavailableMode.name} is coming soon and cannot be used. Choose Local
          1v1 or Play vs CPU to continue.
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[1.45fr_0.85fr] lg:items-start">
        <div className="grid gap-4 sm:grid-cols-2">
          {DRAFT_MODES.map((mode, index) => (
            <ModeCard
              key={mode.id}
              mode={mode}
              index={index}
              selected={mode.status === "available" && mode.id === setup.mode}
              onSelect={() => update({ mode: mode.id })}
            />
          ))}
        </div>

        <ModeDetail mode={selectedMode} />
      </div>
    </section>
  );
}

function ModeArtwork({
  mode,
  index,
  locked,
}: {
  mode: DraftMode;
  index: number;
  locked: boolean;
}) {
  const Glyph = GLYPHS[mode.glyph];
  const pattern = getModePattern(index);

  return (
    <span className="relative block h-28 overflow-hidden rounded-[1.45rem]">
      <span
        aria-hidden="true"
        className={`absolute inset-0 ${locked ? "opacity-55" : ""}`}
        style={{
          backgroundImage: `radial-gradient(circle at 16% 22%, ${mode.accent}dd 0%, transparent 47%), radial-gradient(circle at 88% 82%, ${mode.accent2}b8 0%, transparent 49%), linear-gradient(145deg, #0a1230 0%, #15214e 55%, #09162f 100%)`,
        }}
      />
      <span
        aria-hidden="true"
        className={`absolute inset-0 ${locked ? "opacity-40" : ""}`}
        style={pattern}
      />
      <span
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-12 bg-linear-to-t from-[#060c24]/75 to-transparent"
      />
      <span
        aria-hidden="true"
        className={`absolute -bottom-5 right-3 flex select-none items-center justify-center transition-transform duration-500 group-hover:scale-110 ${
          locked ? "opacity-30" : "opacity-70"
        }`}
        style={{ color: mode.accent2 }}
      >
        <Glyph className="h-24 w-24" />
      </span>

      <span
        className={`absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[0.52rem] font-bold uppercase tracking-[0.12em] backdrop-blur-md ${
          locked
            ? "border-amber-200/70 bg-amber-50/95 text-amber-950"
            : "border-emerald-200/70 bg-emerald-50/95 text-emerald-900"
        }`}
      >
        <span
          className={`h-1.5 w-1.5 rounded-full ${
            locked ? "bg-amber-500" : "bg-emerald-500"
          }`}
        />
        {locked ? "Coming soon" : "Playable now"}
      </span>

      <span
        className="absolute right-3 top-3 inline-flex h-10 min-w-10 items-center justify-center rounded-xl border border-white/60 px-2 font-display text-xs font-extrabold tracking-[0.06em] text-white shadow-[0_12px_26px_-16px_rgba(0,0,0,0.85)]"
        style={{
          background: `linear-gradient(135deg, ${mode.accent}, ${mode.accent2})`,
        }}
      >
        <Glyph className="h-5 w-5" />
      </span>
    </span>
  );
}

function ModeCard({
  mode,
  index,
  selected,
  onSelect,
}: {
  mode: DraftMode;
  index: number;
  selected: boolean;
  onSelect: () => void;
}) {
  const locked = mode.status === "coming-soon";

  return (
    <article
      className={`group relative rounded-[1.75rem] transition-all duration-500 focus-within:ring-4 focus-within:ring-cyan-300/85 focus-within:ring-offset-4 focus-within:ring-offset-[#0a1128] ${
        selected
          ? "surface-bright -translate-y-1 ring-2 ring-brand-violet/80 shadow-[0_32px_80px_-34px_rgba(124,77,255,0.9),0_18px_44px_-30px_rgba(3,8,31,0.7)]"
          : locked
            ? "border border-white/10 bg-[#080d20]/80 shadow-[0_20px_50px_-36px_rgba(2,7,24,0.9)]"
            : "surface-bright hover:-translate-y-1 hover:ring-2 hover:ring-cyan-300/60 hover:shadow-[0_30px_70px_-32px_rgba(61,125,255,0.7)]"
      }`}
    >
      <button
        type="button"
        disabled={locked}
        aria-pressed={selected}
        aria-label={`${mode.name}. ${
          locked ? "Coming soon. Not playable." : "Available now."
        } ${mode.description} ${mode.setupNote}`}
        onClick={onSelect}
        className={`relative flex h-full w-full flex-col overflow-hidden rounded-[1.75rem] p-2.5 text-left focus-visible:outline-none ${
          locked ? "cursor-not-allowed" : "cursor-pointer"
        }`}
      >
        <ModeArtwork mode={mode} index={index} locked={locked} />

        <span className="flex flex-1 flex-col px-2 pb-1 pt-3.5">
          <span className="flex items-start justify-between gap-2">
            <span
              className={`block font-display text-xl font-extrabold uppercase leading-[1.08] tracking-[0.04em] ${
                locked ? "text-white/60" : "text-ink-on-bright"
              }`}
            >
              {mode.name}
            </span>
            {!locked && (
              <span
                className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-1 text-[0.54rem] font-bold uppercase tracking-[0.12em] ${
                  selected
                    ? "border-[#5b36d6]/20 bg-[#5b36d6]/10 text-[#4b29c9]"
                    : "border-ink-on-bright/10 bg-white/65 text-ink-on-bright/55"
                }`}
              >
                {selected && <CheckGlyph className="h-3 w-3" />}
                {selected ? "Selected" : "Select"}
              </span>
            )}
          </span>

          <span
            className={`mt-2 block text-xs leading-relaxed ${
              locked ? "text-white/40" : "text-ink-on-bright/65"
            }`}
          >
            {mode.description}
          </span>

          <span
            className={`mt-auto block border-t pt-3.5 text-[0.68rem] leading-relaxed ${
              locked
                ? "border-white/8 text-white/35"
                : "border-ink-on-bright/10 text-ink-on-bright/50"
            }`}
          >
            {locked
              ? "Locked until this mode ships. Pick an available mode to continue."
              : mode.setupNote}
          </span>
        </span>
      </button>
    </article>
  );
}

function ModeDetail({ mode }: { mode: DraftMode }) {
  const locked = mode.status === "coming-soon";
  const rows = [
    {
      label: "Seats",
      value:
        mode.id === "cpu"
          ? "You vs the machine"
          : mode.id === "local"
            ? "Two named players"
            : "Waiting on accounts",
    },
    {
      label: "Setup asks for",
      value:
        mode.id === "cpu"
          ? "Player name and CPU difficulty"
          : mode.id === "local"
            ? "Both player names"
            : "Locked until the mode ships",
    },
    {
      label: "Status",
      value: locked ? "Coming soon, not playable" : "Ready to configure",
    },
  ];

  return (
    <aside
      aria-label={`Mode details: ${mode.name}`}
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
        style={{ background: `${mode.accent}35` }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-20 -left-14 h-48 w-48 rounded-full blur-[62px]"
        style={{ background: `${mode.accent2}2b` }}
      />

      <div className="relative flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-ink-on-bright/10 bg-white/65 px-2.5 py-1 font-display text-[0.58rem] font-bold uppercase tracking-[0.14em] text-ink-on-bright/65">
          {mode.short}
        </span>
        <span className="font-display text-[0.6rem] font-bold uppercase tracking-[0.22em] text-ink-on-bright/45">
          Mode details
        </span>
      </div>

      <div className="relative mt-5 flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h3 className="font-display text-3xl font-extrabold uppercase leading-none tracking-[0.02em] text-ink-on-bright">
            {mode.name}
          </h3>
          <p className="mt-2 text-[0.68rem] font-bold uppercase leading-relaxed tracking-[0.14em] text-ink-on-bright/45">
            {locked ? "Not playable yet" : "Available now"}
          </p>
        </div>
        <div
          className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-white/60 text-white shadow-[0_18px_38px_-20px_rgba(18,23,51,0.85)]"
          style={{
            background: `linear-gradient(135deg, ${mode.accent}, ${mode.accent2})`,
          }}
        >
          {(() => {
            const Glyph = GLYPHS[mode.glyph];
            return <Glyph className="h-7 w-7" />;
          })()}
        </div>
      </div>

      <p className="relative mt-4 text-sm leading-relaxed text-ink-on-bright/70">
        {mode.description}
      </p>

      <div className="relative mt-5 flex flex-wrap gap-2">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[0.56rem] font-bold uppercase tracking-[0.12em] ${
            locked
              ? "border-amber-600/25 bg-amber-50/85 text-amber-950"
              : "border-emerald-600/20 bg-emerald-50/85 text-emerald-900"
          }`}
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              locked ? "bg-amber-500" : "bg-emerald-500"
            }`}
          />
          {locked ? "Coming soon" : "Ready to configure"}
        </span>
      </div>

      <div className="relative mt-5 space-y-2.5 border-t border-ink-on-bright/10 pt-5">
        {rows.map((row) => (
          <div
            key={row.label}
            className="flex items-start justify-between gap-4 text-sm"
          >
            <span className="text-ink-on-bright/50">{row.label}</span>
            <span className="text-right font-semibold text-ink-on-bright">
              {row.value}
            </span>
          </div>
        ))}
      </div>

      <div
        className={`relative mt-6 rounded-2xl border px-4 py-3.5 ${
          locked
            ? "border-amber-600/20 bg-amber-50/80"
            : "border-[#5b36d6]/15 bg-[#5b36d6]/[0.06]"
        }`}
      >
        <p
          className={`font-display text-[0.6rem] font-bold uppercase tracking-[0.2em] ${
            locked ? "text-amber-900" : "text-[#5b36d6]"
          }`}
        >
          {locked ? "Choose an available mode" : "Next: set players and rules"}
        </p>
        <p className="mt-1.5 text-xs leading-relaxed text-ink-on-bright/65">
          {locked
            ? "This mode is visible but disabled. Switch to Local 1v1 or Play vs CPU to keep moving."
            : mode.setupNote}
        </p>
      </div>
    </aside>
  );
}
