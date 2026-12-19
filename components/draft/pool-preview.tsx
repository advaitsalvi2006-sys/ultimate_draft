"use client";

import { useMemo } from "react";

import { useDraftSetup } from "@/components/draft/draft-setup-context";
import { Pill } from "@/components/ui/primitives";
import {
  CHARACTER_CATEGORIES,
  buildDraftConfig,
} from "@/lib/draft-config";
import { getDraftPoolPreview } from "@/lib/draft-pool-preview";
import { universeRequiresFranchise } from "@/lib/draft-franchise";
import { UNIVERSE_MAP } from "@/lib/universes";

export function PoolPreview({ className = "" }: { className?: string }) {
  const { setup } = useDraftSetup();
  const config = useMemo(() => buildDraftConfig(setup), [setup]);
  const preview = useMemo(() => getDraftPoolPreview(config), [config]);

  const universe = UNIVERSE_MAP[setup.universe];
  const needsFranchise =
    universeRequiresFranchise(setup.universe) && !preview.franchiseName;
  const previewReady = preview.isSufficient && !needsFranchise;
  const franchiseLabel = preview.franchiseName
    ? preview.franchiseName
    : universeRequiresFranchise(setup.universe)
      ? "Not selected"
      : "Whole universe";
  const categoryLabel =
    CHARACTER_CATEGORIES.find((item) => item.id === setup.category)?.label ??
    "All";

  const stats = [
    {
      label: "Canonical characters",
      value: `${preview.canonicalCharacterCount}`,
      detail: "Original catalog entries only",
    },
    {
      label: "Runtime characters",
      value: `${preview.runtimeCharacterCount}`,
      detail: `Includes ${preview.syntheticVariantCount} synthetic variant${
        preview.syntheticVariantCount === 1 ? "" : "s"
      }`,
    },
    {
      label: "Required picks",
      value: `${preview.requiredCharacterCount}`,
      detail: `Both teams combined (${setup.teamSize} per player)`,
    },
  ];

  return (
    <section
      aria-labelledby="pool-preview-heading"
      className={`rounded-3xl border p-6 sm:p-7 ${
        previewReady
          ? "border-cyan-300/20 bg-cyan-300/[0.04]"
          : "border-amber-300/30 bg-amber-300/[0.06]"
      } ${className}`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-display text-[0.62rem] font-bold uppercase tracking-[0.28em] text-white/35">
            Pool check
          </p>
          <h3
            id="pool-preview-heading"
            className="mt-1.5 font-display text-lg font-extrabold uppercase tracking-[0.08em] text-white"
          >
            Character pool preview
          </h3>
        </div>
        <div role="status" aria-live="polite">
          <Pill tone={previewReady ? "live" : "amber"}>
            {needsFranchise
              ? "Franchise required"
              : preview.isSufficient
                ? "Sufficient"
                : "Insufficient"}
          </Pill>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        <span
          className="inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[0.62rem] font-bold uppercase tracking-[0.16em]"
          style={{
            borderColor: `${universe.accent}66`,
            background: `${universe.accent}1f`,
            color: universe.accent2,
          }}
        >
          <span
            className="h-1.5 w-1.5 rounded-full"
            style={{ background: universe.accent }}
          />
          {preview.universeName}
        </span>
        <span className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.04] px-3 py-1.5 text-[0.62rem] font-bold uppercase tracking-[0.16em] text-white/60">
          {franchiseLabel}
        </span>
        <span className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.04] px-3 py-1.5 text-[0.62rem] font-bold uppercase tracking-[0.16em] text-white/60">
          {categoryLabel}
        </span>
      </div>

      <dl className="mt-5 grid gap-3 sm:grid-cols-3">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="rounded-2xl border border-white/8 bg-black/20 px-4 py-3.5"
          >
            <dt className="font-display text-[0.56rem] font-bold uppercase tracking-[0.2em] text-white/35">
              {stat.label}
            </dt>
            <dd className="mt-1.5 font-display text-2xl font-extrabold text-white">
              {stat.value}
            </dd>
            <dd className="mt-1 text-[0.68rem] leading-relaxed text-white/40">
              {stat.detail}
            </dd>
          </div>
        ))}
      </dl>

      {previewReady ? (
        <p className="mt-5 text-xs leading-relaxed text-white/45">
          The runtime pool can fill every roster slot. Canonical counts never
          include synthetic variants. Passes return characters to the pool and
          do not change the total required picks.
        </p>
      ) : (
        <div
          role="alert"
          className="mt-5 rounded-2xl border border-amber-300/25 bg-amber-300/[0.08] px-4 py-3.5"
        >
          <p className="text-sm font-semibold text-amber-100">
            {needsFranchise
              ? `Select an available ${universe.name} franchise to scope the draft pool before entering the arena.`
              : preview.reason}
          </p>
        </div>
      )}
    </section>
  );
}
