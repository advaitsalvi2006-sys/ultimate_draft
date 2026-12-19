"use client";

import { useDraftSetup } from "@/components/draft/draft-setup-context";
import { CheckGlyph, CrosshairGlyph } from "@/components/ui/glyphs";
import { Pill } from "@/components/ui/primitives";
import {
  getFranchiseKindLabel,
  getFranchiseOptions,
  getFranchiseStatusLabel,
  universeRequiresFranchise,
  type FranchiseOption,
} from "@/lib/draft-franchise";
import { UNIVERSE_MAP } from "@/lib/universes";

const CARD_ACCENTS = [
  { from: "#22d3ee", to: "#818cf8" },
  { from: "#f472b6", to: "#a855f7" },
  { from: "#f59e0b", to: "#ef4444" },
  { from: "#34d399", to: "#22d3ee" },
  { from: "#fb7185", to: "#f97316" },
  { from: "#60a5fa", to: "#8b5cf6" },
] as const;

export function FranchiseSelector({
  showErrors = false,
}: {
  showErrors?: boolean;
}) {
  const { setup, update, errors } = useDraftSetup();

  if (!universeRequiresFranchise(setup.universe)) return null;

  const universe = UNIVERSE_MAP[setup.universe];
  const options = getFranchiseOptions(setup.universe);
  const selected = options.find(
    (option) => option.franchise.id === setup.franchiseId,
  );
  const showMissingError = showErrors && !selected?.selectable;

  return (
    <div className="grid gap-8 lg:grid-cols-[1.45fr_0.95fr]">
      <div className="space-y-4">
        {(showMissingError || errors.franchiseId) && (
          <div
            role="alert"
            className="rounded-2xl border border-rose-400/25 bg-rose-500/[0.06] px-5 py-4"
          >
            <p className="text-sm font-semibold text-rose-200">
              {errors.franchiseId ??
                `Pick an available ${universe.name} franchise before continuing.`}
            </p>
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {options.map((option, index) => {
            const accent = CARD_ACCENTS[index % CARD_ACCENTS.length];
            const isSelected = option.franchise.id === setup.franchiseId;

            return (
              <FranchiseCard
                key={option.franchise.id}
                option={option}
                accent={accent}
                selected={isSelected}
                onSelect={() =>
                  update({ franchiseId: option.franchise.id })
                }
              />
            );
          })}
        </div>
      </div>

      <aside className="relative overflow-hidden rounded-3xl border border-white/10 bg-linear-to-b from-white/[0.05] to-transparent p-7 sm:p-8">
        <div
          className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full blur-[70px]"
          style={{ background: universe.accent }}
        />
        <div className="relative flex items-center gap-2.5">
          <Pill tone="cyan">{universe.name}</Pill>
          <span className="font-display text-[0.68rem] font-bold uppercase tracking-[0.28em] text-white/45">
            Franchise scope
          </span>
        </div>

        {selected ? (
          <>
            <div className="relative mt-5 flex items-start justify-between gap-4">
              <div>
                <h3 className="font-display text-3xl font-extrabold uppercase tracking-[0.02em] text-white">
                  {selected.franchise.name}
                </h3>
                <p className="mt-2 text-xs font-semibold uppercase tracking-[0.16em] text-white/35">
                  {getFranchiseKindLabel(selected.franchise.kind)}
                </p>
              </div>
              <div
                className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-white/12"
                style={{
                  background: `${universe.accent}2e`,
                  color: universe.accent2,
                }}
              >
                {selected.franchise.kind === "aggregate" ? (
                  <CrosshairGlyph className="h-7 w-7" />
                ) : (
                  <CheckGlyph className="h-6 w-6" />
                )}
              </div>
            </div>

            <p className="relative mt-4 text-sm leading-relaxed text-white/55">
              {selected.franchise.kind === "aggregate"
                ? `Draft from every populated franchise across the ${universe.name} universe.`
                : `Only characters tied to ${selected.franchise.name} enter the draft pool.`}
            </p>

            <div className="relative mt-7 space-y-3 border-t border-white/8 pt-6">
              {[
                {
                  label: "Status",
                  value: getFranchiseStatusLabel(selected.readiness.status),
                },
                {
                  label: "Canonical characters",
                  value: `${selected.readiness.canonicalCharacterCount}`,
                },
                {
                  label: "Runtime characters",
                  value: `${selected.readiness.runtimeCharacterCount}`,
                },
              ].map((row) => (
                <div
                  key={row.label}
                  className="flex items-start justify-between gap-4 text-sm"
                >
                  <span className="text-white/35">{row.label}</span>
                  <span className="text-right font-semibold text-white/75">
                    {row.value}
                  </span>
                </div>
              ))}
            </div>

            <p className="relative mt-5 text-xs leading-relaxed text-white/35">
              Runtime characters can include synthetic variants. Canonical
              counts only include canonical roster entries.
            </p>
          </>
        ) : (
          <>
            <h3 className="relative mt-5 font-display text-3xl font-extrabold uppercase tracking-[0.02em] text-white">
              Choose a franchise
            </h3>
            <p className="relative mt-4 text-sm leading-relaxed text-white/55">
              Every {universe.name} draft starts from a single franchise or the
              full universe union. Pick one available card to unlock the next
              step.
            </p>
            <p className="relative mt-5 rounded-2xl border border-dashed border-white/12 bg-white/[0.02] px-4 py-3 text-xs leading-relaxed text-white/40">
              Canonical counts stay separate from runtime totals. Unpopulated
              franchises stay locked until characters are added.
            </p>
          </>
        )}
      </aside>
    </div>
  );
}

function FranchiseCard({
  option,
  accent,
  selected,
  onSelect,
}: {
  option: FranchiseOption;
  accent: { from: string; to: string };
  selected: boolean;
  onSelect: () => void;
}) {
  const { franchise, readiness, selectable } = option;
  const statusLabel = getFranchiseStatusLabel(readiness.status);
  const kindLabel = getFranchiseKindLabel(franchise.kind);

  return (
    <button
      type="button"
      disabled={!selectable}
      aria-pressed={selected}
      aria-label={`${franchise.name}, ${kindLabel}, ${statusLabel}. Canonical characters: ${readiness.canonicalCharacterCount}. Runtime characters: ${readiness.runtimeCharacterCount}.`}
      onClick={onSelect}
      className={`group relative overflow-hidden rounded-3xl border p-6 text-left transition-all duration-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 focus-visible:ring-offset-2 focus-visible:ring-offset-black ${
        !selectable
          ? "cursor-not-allowed border-white/8 bg-white/[0.015] opacity-60"
          : selected
            ? "-translate-y-1 bg-white/[0.07]"
            : "border-white/10 bg-white/[0.03] hover:-translate-y-1 hover:border-white/25 hover:bg-white/[0.06]"
      }`}
      style={
        selected
          ? {
              borderColor: `${accent.from}aa`,
              boxShadow: `0 26px 60px -30px ${accent.from}, inset 0 0 0 1px ${accent.from}24`,
            }
          : undefined
      }
    >
      <span
        className={`pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full blur-[55px] transition-opacity duration-500 ${
          !selectable
            ? "opacity-0"
            : selected
              ? "opacity-90"
              : "opacity-0 group-hover:opacity-70"
        }`}
        style={{
          background: `linear-gradient(135deg, ${accent.from}, ${accent.to})`,
        }}
      />

      {selected && (
        <span
          className="pointer-events-none absolute inset-x-0 top-0 h-px"
          style={{
            background: `linear-gradient(90deg, transparent, ${accent.to}, transparent)`,
          }}
        />
      )}

      <span className="relative flex items-start justify-between gap-3">
        <span
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border transition-transform duration-400 group-hover:scale-110"
          style={{
            background: selectable
              ? `linear-gradient(140deg, ${accent.from}36, ${accent.to}1f)`
              : "rgba(255,255,255,0.03)",
            borderColor: selectable ? `${accent.from}55` : "rgba(255,255,255,0.08)",
            color: selectable ? accent.to : "rgba(255,255,255,0.3)",
          }}
        >
          {franchise.kind === "aggregate" ? (
            <CrosshairGlyph className="h-5 w-5" />
          ) : (
            <CheckGlyph className="h-5 w-5" />
          )}
        </span>

        <span className="flex flex-col items-end gap-1.5">
          <span
            className={`inline-flex items-center rounded-full border px-2.5 py-1 text-[0.56rem] font-bold uppercase tracking-[0.14em] ${
              readiness.status === "unpopulated"
                ? "border-white/10 bg-white/[0.03] text-white/35"
                : readiness.status === "ready"
                  ? "border-emerald-400/30 bg-emerald-400/10 text-emerald-300"
                  : "border-cyan-300/30 bg-cyan-300/10 text-cyan-200"
            }`}
          >
            {statusLabel}
          </span>

          {selected && (
            <span
              className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[0.56rem] font-bold uppercase tracking-[0.14em] text-white"
              style={{ background: `${accent.from}33`, border: `1px solid ${accent.from}88` }}
            >
              <CheckGlyph className="h-3 w-3" />
              Selected
            </span>
          )}
        </span>
      </span>

      <span className="relative mt-5 block">
        <span className="block font-display text-xl font-extrabold uppercase tracking-[0.04em] text-white">
          {franchise.name}
        </span>
        <span className="mt-1.5 block text-xs font-semibold uppercase tracking-[0.14em] text-white/35">
          {kindLabel}
        </span>
      </span>

      <span className="relative mt-5 grid grid-cols-2 gap-2">
        <span className="rounded-xl border border-white/8 bg-white/[0.03] px-3 py-2.5">
          <span className="block font-display text-[0.55rem] font-bold uppercase tracking-[0.16em] text-white/35">
            Canonical
          </span>
          <span className="mt-1 block font-display text-lg font-extrabold text-white/80">
            {readiness.canonicalCharacterCount}
          </span>
        </span>
        <span className="rounded-xl border border-white/8 bg-white/[0.03] px-3 py-2.5">
          <span className="block font-display text-[0.55rem] font-bold uppercase tracking-[0.16em] text-white/35">
            Runtime
          </span>
          <span className="mt-1 block font-display text-lg font-extrabold text-white/80">
            {readiness.runtimeCharacterCount}
          </span>
        </span>
      </span>

      <span className="relative mt-4 block border-t border-white/8 pt-3 text-xs leading-relaxed text-white/40">
        {selectable
          ? readiness.status === "ready"
            ? "Meets canonical roster readiness checks."
            : "Populated roster available for drafting."
          : "Not available yet. No canonical characters are attached to this franchise."}
      </span>
    </button>
  );
}
