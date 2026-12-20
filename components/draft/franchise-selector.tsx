"use client";

import { useMemo, type CSSProperties } from "react";

import { useDraftSetup } from "@/components/draft/draft-setup-context";
import { CheckGlyph, LayersGlyph } from "@/components/ui/glyphs";
import {
  getFranchiseKindLabel,
  getFranchiseOptions,
  universeRequiresFranchise,
  type FranchiseAvailabilityStatus,
  type FranchiseOption,
} from "@/lib/draft-franchise";
import {
  CHARACTER_CATEGORIES,
  buildDraftConfig,
  type TeamSize,
} from "@/lib/draft-config";
import { getDraftPoolPreview } from "@/lib/draft-pool-preview";
import { UNIVERSE_MAP, type Universe } from "@/lib/universes";

const CARD_ACCENTS = [
  { from: "#6d3df5", to: "#22d3ee" },
  { from: "#f97316", to: "#facc15" },
  { from: "#2563eb", to: "#7c4dff" },
  { from: "#0d9488", to: "#22d3ee" },
  { from: "#db2777", to: "#8b5cf6" },
  { from: "#d97706", to: "#ef4444" },
  { from: "#4f46e5", to: "#38bdf8" },
  { from: "#059669", to: "#84cc16" },
] as const;

const AVAILABILITY_DISPLAY: Record<
  FranchiseAvailabilityStatus,
  { label: string; badgeClass: string; dotClass: string }
> = {
  ready: {
    label: "Ready",
    badgeClass: "border-emerald-300/80 bg-emerald-50/95 text-emerald-900",
    dotClass: "bg-emerald-500",
  },
  limited: {
    label: "Limited",
    badgeClass: "border-amber-300/80 bg-amber-50/95 text-amber-950",
    dotClass: "bg-amber-500",
  },
  unpopulated: {
    label: "Unpopulated",
    badgeClass: "border-white/15 bg-[#081026]/70 text-white/65",
    dotClass: "bg-white/40",
  },
};

const STOP_WORDS = new Set(["the", "of", "and", "a", "an", "in", "x"]);

function getMonogram(name: string): string {
  const words = name
    .split(/[^A-Za-z0-9]+/)
    .map((word) => word.trim())
    .filter((word) => /[A-Za-z]/.test(word));

  if (words.length === 0) return "??";

  const meaningful = words.filter(
    (word) => !STOP_WORDS.has(word.toLowerCase()),
  );
  const source = meaningful.length > 0 ? meaningful : words;

  if (source.length === 1) {
    return source[0].slice(0, 2).toUpperCase();
  }

  if (source[0].toLowerCase() === source[1].toLowerCase()) {
    return source[0].slice(0, 2).toUpperCase();
  }

  return `${source[0][0]}${source[1][0]}`.toUpperCase();
}

function getPatternStyle(index: number): CSSProperties {
  if (index % 3 === 0) {
    return {
      backgroundImage:
        "repeating-radial-gradient(circle at 86% 42%, transparent 0 13px, rgba(255,255,255,0.17) 13px 14px)",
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

function getFranchiseSummary({
  franchise,
  readiness,
  universeName,
}: FranchiseOption & { universeName: string }): string {
  if (readiness.status === "unpopulated") {
    return "No canonical or runtime characters are attached yet.";
  }

  if (franchise.kind === "aggregate") {
    return `Combines every populated ${universeName} franchise in one draft pool.`;
  }

  return `A scoped ${universeName} pool containing only ${franchise.name} characters.`;
}

export function FranchiseSelector({
  showErrors = false,
}: {
  showErrors?: boolean;
}) {
  const { setup, update, errors } = useDraftSetup();
  const options = useMemo(
    () =>
      getFranchiseOptions(setup.universe, {
        teamSize: setup.teamSize,
        category: setup.category,
      }),
    [setup.category, setup.teamSize, setup.universe],
  );

  if (!universeRequiresFranchise(setup.universe)) return null;

  const universe = UNIVERSE_MAP[setup.universe];
  const selected = options.find(
    (option) => option.franchise.id === setup.franchiseId,
  );
  const readyCount = options.filter(
    (option) => option.availability.status === "ready",
  ).length;
  const limitedCount = options.filter(
    (option) => option.availability.status === "limited",
  ).length;
  const emptyCount = options.filter(
    (option) => option.availability.status === "unpopulated",
  ).length;
  const aggregateOption = options.find(
    (option) =>
      option.franchise.kind === "aggregate" &&
      option.availability.supportsCurrentRules,
  );
  const showMissingError = showErrors && !selected?.selectable;
  const selectedPreview = selected?.selectable
    ? getDraftPoolPreview(buildDraftConfig(setup))
    : null;
  const categoryLabel =
    CHARACTER_CATEGORIES.find((item) => item.id === setup.category)?.label ??
    "All";

  return (
    <section aria-labelledby="franchise-step-heading" className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-display text-[0.66rem] font-bold uppercase tracking-[0.28em] text-brand-cyan-soft">
            Step 02 · Franchise
          </p>
          <h2
            id="franchise-step-heading"
            className="mt-1.5 font-display text-2xl font-extrabold uppercase tracking-[0.03em] text-white sm:text-3xl"
          >
            Choose a franchise
          </h2>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full border border-emerald-300/25 bg-emerald-400/10 px-3 py-1.5 text-[0.58rem] font-bold uppercase tracking-[0.12em] text-emerald-100">
            {readyCount} ready
          </span>
          <span className="rounded-full border border-amber-300/25 bg-amber-400/10 px-3 py-1.5 text-[0.58rem] font-bold uppercase tracking-[0.12em] text-amber-100">
            {limitedCount} limited
          </span>
          <span className="rounded-full border border-white/12 bg-white/[0.04] px-3 py-1.5 text-[0.58rem] font-bold uppercase tracking-[0.12em] text-ink-muted">
            {emptyCount} empty
          </span>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.55fr_0.85fr] lg:items-start">
        <div className="space-y-4">
          {(showMissingError || errors.franchiseId) && (
            <div
              role="alert"
              className="rounded-2xl border border-rose-400/25 bg-rose-500/[0.08] px-5 py-4"
            >
              <p className="text-sm font-semibold text-rose-200">
                {errors.franchiseId ??
                  `Pick an available ${universe.name} franchise before continuing.`}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-rose-100/65">
                Unpopulated franchises stay locked because they have no
                canonical characters to draft.
              </p>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {options.map((option, index) => {
              const accent =
                option.franchise.kind === "aggregate"
                  ? { from: universe.accent, to: universe.accent2 }
                  : CARD_ACCENTS[index % CARD_ACCENTS.length];
              const isSelected = option.franchise.id === setup.franchiseId;

              return (
                <FranchiseCard
                  key={option.franchise.id}
                  option={option}
                  accent={accent}
                  index={index}
                  selected={isSelected}
                  universeName={universe.name}
                  teamSize={setup.teamSize}
                  categoryLabel={categoryLabel}
                  onSelect={() =>
                    update({ franchiseId: option.franchise.id })
                  }
                />
              );
            })}
          </div>
        </div>

        <FranchiseDetail
          universe={universe}
          selected={selected}
          selectedPreview={selectedPreview}
          readyCount={readyCount}
          limitedCount={limitedCount}
          emptyCount={emptyCount}
          teamSize={setup.teamSize}
          categoryLabel={categoryLabel}
          aggregateOption={aggregateOption}
          onSelectAggregate={() => {
            if (aggregateOption) {
              update({ franchiseId: aggregateOption.franchise.id });
            }
          }}
        />
      </div>
    </section>
  );
}

function FranchiseArtwork({
  option,
  accent,
  index,
  universeName,
}: {
  option: FranchiseOption;
  accent: { from: string; to: string };
  index: number;
  universeName: string;
}) {
  const { franchise, selectable, availability } = option;
  const monogram = getMonogram(franchise.name);
  const display = AVAILABILITY_DISPLAY[availability.status];

  return (
    <span
      className={`relative block h-28 overflow-hidden rounded-[1.45rem] ${
        selectable ? "" : "opacity-55"
      }`}
    >
      <span
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          backgroundImage: `radial-gradient(circle at 14% 20%, ${accent.from}dd 0%, transparent 46%), radial-gradient(circle at 88% 82%, ${accent.to}b8 0%, transparent 48%), linear-gradient(145deg, #0a1230 0%, #15214e 55%, #09162f 100%)`,
        }}
      />
      <span
        aria-hidden="true"
        className="absolute inset-0"
        style={getPatternStyle(index)}
      />
      <span
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-12 bg-linear-to-t from-[#060c24]/75 to-transparent"
      />
      <span
        aria-hidden="true"
        className="absolute -bottom-4 right-2 select-none font-display text-[5rem] font-black uppercase leading-none tracking-[-0.08em] text-white/[0.14]"
      >
        {monogram}
      </span>

      <span
        className={`absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full border px-2 py-1 text-[0.5rem] font-bold uppercase tracking-[0.08em] backdrop-blur-md ${display.badgeClass}`}
      >
        <span className={`h-1.5 w-1.5 rounded-full ${display.dotClass}`} />
        {display.label}
      </span>

      <span
        className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-xl border border-white/60 font-display text-xs font-extrabold tracking-[0.04em] text-white shadow-[0_12px_26px_-16px_rgba(0,0,0,0.85)]"
        style={{
          background: `linear-gradient(135deg, ${accent.from}, ${accent.to})`,
        }}
      >
        {franchise.kind === "aggregate" ? (
          <LayersGlyph className="h-5 w-5" />
        ) : (
          <span aria-hidden="true">{monogram}</span>
        )}
      </span>

      <span className="sr-only">{universeName} franchise</span>
    </span>
  );
}

function FranchiseCard({
  option,
  accent,
  index,
  selected,
  universeName,
  teamSize,
  categoryLabel,
  onSelect,
}: {
  option: FranchiseOption;
  accent: { from: string; to: string };
  index: number;
  selected: boolean;
  universeName: string;
  teamSize: TeamSize;
  categoryLabel: string;
  onSelect: () => void;
}) {
  const { franchise, readiness, selectable, availability } = option;
  const display = AVAILABILITY_DISPLAY[availability.status];
  const kindLabel = getFranchiseKindLabel(franchise.kind);
  const summary = getFranchiseSummary({ ...option, universeName });
  const largestSupportedTeamSize =
    availability.supportedTeamSizes[
      availability.supportedTeamSizes.length - 1
    ];
  const supportLine =
    availability.status === "unpopulated"
      ? "No canonical characters. Locked until the roster is populated."
      : availability.supportsCurrentRules
        ? `Supports ${teamSize} per player with ${categoryLabel}: ${availability.runtimeCharacterCount} eligible.`
        : largestSupportedTeamSize
          ? `Short by ${availability.shortfall} at ${teamSize} per player. ${largestSupportedTeamSize} per player works.`
          : `Short by ${availability.shortfall} at ${teamSize} per player. No supported team size with ${categoryLabel}.`;

  return (
    <article
      className={`group relative rounded-[1.75rem] transition-all duration-500 focus-within:ring-4 focus-within:ring-cyan-300/85 focus-within:ring-offset-4 focus-within:ring-offset-[#0a1128] ${
        selected
          ? availability.status === "ready"
            ? "surface-bright -translate-y-1 ring-2 ring-brand-violet/80 shadow-[0_32px_80px_-34px_rgba(124,77,255,0.9),0_18px_44px_-30px_rgba(3,8,31,0.7)]"
            : "surface-bright -translate-y-1 ring-2 ring-amber-500/80 shadow-[0_32px_80px_-34px_rgba(245,165,36,0.75),0_18px_44px_-30px_rgba(3,8,31,0.7)]"
          : selectable
            ? "surface-bright hover:-translate-y-1 hover:ring-2 hover:ring-cyan-300/60 hover:shadow-[0_30px_70px_-32px_rgba(61,125,255,0.7)]"
            : "border border-white/10 bg-white/[0.025] shadow-[0_20px_50px_-36px_rgba(2,7,24,0.9)]"
      }`}
    >
      <button
        type="button"
        disabled={!selectable}
        aria-pressed={selected}
        aria-label={`${franchise.name}, ${kindLabel}, ${display.label}. Eligible runtime characters for ${teamSize} per player and ${categoryLabel}: ${availability.runtimeCharacterCount}. Required: ${availability.requiredCharacterCount}. ${
          availability.supportsCurrentRules
            ? "This franchise supports the current rules."
            : `Short by ${availability.shortfall}.`
        } Canonical characters: ${readiness.canonicalCharacterCount}. Runtime characters: ${readiness.runtimeCharacterCount}. ${
          selectable
            ? summary
            : "Empty pool. This franchise cannot be selected until characters are added."
        }`}
        title={
          selectable
            ? undefined
            : `${franchise.name} has no draftable characters yet.`
        }
        onClick={onSelect}
        className={`relative flex h-full w-full flex-col overflow-hidden rounded-[1.75rem] p-2.5 text-left focus-visible:outline-none ${
          selectable ? "cursor-pointer" : "cursor-not-allowed"
        }`}
      >
        <FranchiseArtwork
          option={option}
          accent={accent}
          index={index}
          universeName={universeName}
        />

        <span className="flex flex-1 flex-col px-2 pb-1 pt-3.5">
          <span className="flex items-start justify-between gap-2">
            <span
              className={`block text-[0.56rem] font-bold uppercase tracking-[0.14em] ${
                selectable ? "text-[#5b36d6]" : "text-white/35"
              }`}
            >
              {kindLabel}
            </span>
            {selected && (
              <span
                className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-1 text-[0.55rem] font-bold uppercase tracking-[0.12em] ${
                  availability.status === "ready"
                    ? "border-[#5b36d6]/20 bg-[#5b36d6]/10 text-[#4b29c9]"
                    : "border-amber-600/25 bg-amber-50 text-amber-950"
                }`}
              >
                <CheckGlyph className="h-3 w-3" />
                Selected
              </span>
            )}
          </span>

          <span
            className={`mt-1 block font-display text-[1.3rem] font-extrabold uppercase leading-[1.08] tracking-[0.03em] ${
              selectable ? "text-ink-on-bright" : "text-white/60"
            }`}
          >
            {franchise.name}
          </span>

          <span
            className={`mt-1.5 block text-xs leading-relaxed ${
              selectable ? "text-ink-on-bright/65" : "text-white/40"
            }`}
          >
            {summary}
          </span>

          <span className="mt-auto grid grid-cols-2 gap-2 pt-4">
            <span
              className={`rounded-xl border px-2.5 py-2 ${
                selectable
                  ? "border-ink-on-bright/10 bg-white/65"
                  : "border-white/8 bg-white/[0.03]"
              }`}
            >
              <span
                className={`block font-display text-[0.52rem] font-bold uppercase tracking-[0.13em] ${
                  selectable ? "text-ink-on-bright/50" : "text-white/35"
                }`}
              >
                Canonical
              </span>
              <span
                className={`mt-0.5 block font-display text-lg font-extrabold leading-none ${
                  selectable ? "text-ink-on-bright" : "text-white/55"
                }`}
              >
                {readiness.canonicalCharacterCount}
              </span>
            </span>
            <span
              className={`rounded-xl border px-2.5 py-2 ${
                selectable
                  ? "border-ink-on-bright/10 bg-white/65"
                  : "border-white/8 bg-white/[0.03]"
              }`}
            >
              <span
                className={`block font-display text-[0.52rem] font-bold uppercase tracking-[0.13em] ${
                  selectable ? "text-ink-on-bright/50" : "text-white/35"
                }`}
              >
                Eligible now
              </span>
              <span
                className={`mt-0.5 block font-display text-lg font-extrabold leading-none ${
                  selectable ? "text-ink-on-bright" : "text-white/55"
                }`}
              >
                {availability.runtimeCharacterCount}
              </span>
            </span>
          </span>

          <span
            className={`mt-3 block border-t pt-2.5 text-[0.68rem] leading-relaxed ${
              availability.status === "unpopulated"
                ? "border-white/8 text-white/35"
                : availability.supportsCurrentRules
                  ? "border-emerald-700/15 text-emerald-900"
                  : "border-amber-700/15 text-amber-900"
            }`}
          >
            {supportLine}
          </span>
        </span>
      </button>
    </article>
  );
}

function FranchiseDetail({
  universe,
  selected,
  selectedPreview,
  readyCount,
  limitedCount,
  emptyCount,
  teamSize,
  categoryLabel,
  aggregateOption,
  onSelectAggregate,
}: {
  universe: Universe;
  selected: FranchiseOption | undefined;
  selectedPreview: ReturnType<typeof getDraftPoolPreview> | null;
  readyCount: number;
  limitedCount: number;
  emptyCount: number;
  teamSize: TeamSize;
  categoryLabel: string;
  aggregateOption: FranchiseOption | undefined;
  onSelectAggregate: () => void;
}) {
  const display = selected
    ? AVAILABILITY_DISPLAY[selected.availability.status]
    : undefined;
  const poolReady = selectedPreview !== null && selectedPreview.isSufficient;
  const hasPreview = selected !== undefined && selectedPreview !== null;
  const largestSupportedTeamSize = selected
    ? selected.availability.supportedTeamSizes[
        selected.availability.supportedTeamSizes.length - 1
      ]
    : undefined;
  const canUseAggregate =
    selected !== undefined &&
    !selected.availability.supportsCurrentRules &&
    aggregateOption !== undefined &&
    aggregateOption.availability.supportsCurrentRules;

  return (
    <aside
      aria-label={
        selected
          ? `Selected franchise: ${selected.franchise.name}`
          : "Franchise selection status"
      }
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
        style={{ background: `${universe.accent}35` }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-20 -left-14 h-48 w-48 rounded-full blur-[62px]"
        style={{ background: `${universe.accent2}2b` }}
      />

      <div className="relative flex flex-wrap items-center gap-2">
        <span
          className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[0.58rem] font-bold uppercase tracking-[0.14em]"
          style={{
            borderColor: `${universe.accent}55`,
            background: `${universe.accent}16`,
            color: universe.id === "cartoons" ? "#8a4b00" : universe.accent,
          }}
        >
          <span
            className="h-2 w-2 rounded-full"
            style={{ background: universe.accent }}
          />
          {universe.name}
        </span>
        <span className="font-display text-[0.6rem] font-bold uppercase tracking-[0.22em] text-ink-on-bright/45">
          Franchise scope
        </span>
      </div>

      {selected && display ? (
        <>
          <div className="relative mt-5 flex items-start justify-between gap-4">
            <div className="min-w-0">
              <h3 className="font-display text-3xl font-extrabold uppercase leading-none tracking-[0.02em] text-ink-on-bright">
                {selected.franchise.name}
              </h3>
              <p className="mt-2 text-[0.66rem] font-bold uppercase tracking-[0.14em] text-ink-on-bright/45">
                {getFranchiseKindLabel(selected.franchise.kind)}
              </p>
            </div>
            <span
              className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-white/60 font-display text-sm font-extrabold text-white shadow-[0_18px_38px_-20px_rgba(18,23,51,0.85)]"
              style={{
                background: `linear-gradient(135deg, ${universe.accent}, ${universe.accent2})`,
              }}
            >
              {selected.franchise.kind === "aggregate" ? (
                <LayersGlyph className="h-7 w-7" />
              ) : (
                <span aria-hidden="true">
                  {getMonogram(selected.franchise.name)}
                </span>
              )}
            </span>
          </div>

          <div className="relative mt-4 flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[0.56rem] font-bold uppercase tracking-[0.12em] ${display.badgeClass}`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${display.dotClass}`} />
              {display.label}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-700/15 bg-cyan-50/85 px-2.5 py-1 text-[0.56rem] font-bold uppercase tracking-[0.12em] text-cyan-900">
              <CheckGlyph className="h-3 w-3" />
              1 franchise selected
            </span>
          </div>

          <p
            className="relative mt-4 text-sm leading-relaxed text-ink-on-bright/70"
          >
            {getFranchiseSummary({
              ...selected,
              universeName: universe.name,
            })}
          </p>

          <div className="relative mt-5 space-y-2.5 border-t border-ink-on-bright/10 pt-5">
            {[
              {
                label: "Canonical characters",
                value: `${selected.readiness.canonicalCharacterCount}`,
              },
              {
                label: "Runtime characters",
                value: `${selected.readiness.runtimeCharacterCount}`,
              },
              {
                label: `Eligible now · ${categoryLabel}`,
                value: `${selected.availability.runtimeCharacterCount}`,
              },
              {
                label: `Required · ${teamSize} per player`,
                value: `${selected.availability.requiredCharacterCount}`,
              },
            ].map((row) => (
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

          {hasPreview && selectedPreview && (
            <div
              role="status"
              aria-live="polite"
              className={`relative mt-5 rounded-2xl border px-4 py-3.5 ${
                poolReady
                  ? "border-emerald-600/20 bg-emerald-50/85"
                  : "border-amber-500/25 bg-amber-50/85"
              }`}
            >
              <p
                className={`font-display text-[0.6rem] font-bold uppercase tracking-[0.2em] ${
                  poolReady ? "text-emerald-800" : "text-amber-900"
                }`}
              >
                {poolReady
                  ? "Fits this setup"
                  : `Short by ${selectedPreview.shortfall} for this setup`}
              </p>
              <p
                className={`mt-1.5 text-xs leading-relaxed ${
                  poolReady ? "text-emerald-950/70" : "text-amber-950/75"
                }`}
              >
                {poolReady
                  ? `${selectedPreview.runtimeCharacterCount} eligible runtime characters cover the ${selectedPreview.requiredCharacterCount} picks required at ${teamSize} per player.`
                  : `${selectedPreview.runtimeCharacterCount} eligible runtime characters match the ${categoryLabel} filter; ${teamSize} per player needs ${selectedPreview.requiredCharacterCount}.`}
              </p>

              {!poolReady && (
                <div className="mt-3 space-y-2">
                  <p className="text-xs leading-relaxed text-amber-950/70">
                    {largestSupportedTeamSize
                      ? `Try ${largestSupportedTeamSize} per player, which this scope can support.`
                      : `No standard team size fits this category. Broaden the category or choose a larger scope.`}
                  </p>
                  {selected.availability.supportedCategories.length > 0 && (
                    <p className="text-xs leading-relaxed text-amber-950/70">
                      At {teamSize} per player, try{" "}
                      {selected.availability.supportedCategories
                        .map(
                          (category) =>
                            CHARACTER_CATEGORIES.find(
                              (item) => item.id === category,
                            )?.label ?? category,
                        )
                        .join(" or ")}
                      .
                    </p>
                  )}
                  {canUseAggregate && aggregateOption && (
                    <button
                      type="button"
                      onClick={onSelectAggregate}
                      className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-amber-700/25 bg-white/75 px-3.5 py-2 text-[0.6rem] font-bold uppercase tracking-[0.12em] text-amber-950 transition-colors hover:bg-white"
                    >
                      Use {aggregateOption.franchise.name} ·{" "}
                      {aggregateOption.availability.runtimeCharacterCount}{" "}
                      eligible
                    </button>
                  )}
                </div>
              )}
            </div>
          )}

          <p className="relative mt-4 text-[0.66rem] leading-relaxed text-ink-on-bright/50">
            Runtime characters include synthetic variants built from canonical
            entries. Canonical counts include only original roster entries.
          </p>
        </>
      ) : (
        <>
          <h3 className="relative mt-5 font-display text-3xl font-extrabold uppercase leading-none tracking-[0.02em] text-ink-on-bright">
            Choose a franchise
          </h3>
          <p className="relative mt-4 text-sm leading-relaxed text-ink-on-bright/70">
            Every {universe.name} draft starts from one franchise or the full
            universe union. Pick any available card to unlock the next step.
          </p>

          <div className="relative mt-5 grid grid-cols-3 gap-2">
            <div className="rounded-2xl border border-emerald-600/15 bg-emerald-50/80 px-3 py-3">
              <p className="font-display text-[0.54rem] font-bold uppercase tracking-[0.16em] text-emerald-800/70">
                Ready
              </p>
              <p className="mt-1 font-display text-2xl font-extrabold leading-none text-emerald-900">
                {readyCount}
              </p>
            </div>
            <div className="rounded-2xl border border-amber-600/15 bg-amber-50/80 px-3 py-3">
              <p className="font-display text-[0.54rem] font-bold uppercase tracking-[0.16em] text-amber-900/70">
                Limited
              </p>
              <p className="mt-1 font-display text-2xl font-extrabold leading-none text-amber-950">
                {limitedCount}
              </p>
            </div>
            <div className="rounded-2xl border border-ink-on-bright/10 bg-white/65 px-3 py-3">
              <p className="font-display text-[0.54rem] font-bold uppercase tracking-[0.16em] text-ink-on-bright/45">
                Empty
              </p>
              <p className="mt-1 font-display text-2xl font-extrabold leading-none text-ink-on-bright/70">
                {emptyCount}
              </p>
            </div>
          </div>

          {readyCount + limitedCount === 0 ? (
            <p
              role="alert"
              className="relative mt-5 rounded-2xl border border-rose-500/25 bg-rose-50/85 px-4 py-3.5 text-xs leading-relaxed text-rose-950/75"
            >
              No {universe.name} franchises have draftable characters yet.
              Choose a different universe to start a valid draft.
            </p>
          ) : (
            <p className="relative mt-5 rounded-2xl border border-dashed border-ink-on-bright/15 bg-white/45 px-4 py-3.5 text-xs leading-relaxed text-ink-on-bright/55">
              Availability is recalculated from the selected team size and
              category. Limited franchises stay selectable because a smaller
              board or broader category may still work; unpopulated franchises
              stay locked until characters are added.
            </p>
          )}
        </>
      )}
    </aside>
  );
}
