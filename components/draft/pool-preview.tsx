"use client";

import { useMemo } from "react";

import { useDraftSetup } from "@/components/draft/draft-setup-context";
import { CHARACTER_CATEGORIES, buildDraftConfig } from "@/lib/draft-config";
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
  const emptyPool = !needsFranchise && preview.runtimeCharacterCount === 0;
  const franchiseLabel = preview.franchiseName
    ? preview.franchiseName
    : universeRequiresFranchise(setup.universe)
      ? "Franchise not selected"
      : "Whole universe";
  const categoryLabel =
    CHARACTER_CATEGORIES.find((item) => item.id === setup.category)?.label ??
    "All";

  const statusLabel = needsFranchise
    ? "Franchise required"
    : emptyPool
      ? "Empty pool"
      : preview.isSufficient
        ? "Pool ready"
        : `Short by ${preview.shortfall}`;

  const statusTone = previewReady
    ? "border-emerald-600/20 bg-emerald-50/90 text-emerald-900"
    : emptyPool
      ? "border-rose-600/20 bg-rose-50/90 text-rose-900"
      : "border-amber-600/25 bg-amber-50/90 text-amber-950";

  const stats = needsFranchise
    ? [
        {
          label: "Canonical characters",
          value: "—",
          detail: "Original catalog entries matching filters",
        },
        {
          label: "Runtime available",
          value: "—",
          detail: "Canonical entries plus synthetic variants",
        },
        {
          label: "Required picks",
          value: `${preview.requiredCharacterCount}`,
          detail: `${setup.teamSize} per player × 2 players`,
        },
        {
          label: "Missing",
          value: "—",
          detail: "Waiting on franchise scope",
        },
      ]
    : [
        {
          label: "Canonical characters",
          value: `${preview.canonicalCharacterCount}`,
          detail: "Original catalog entries matching filters",
        },
        {
          label: "Runtime available",
          value: `${preview.runtimeCharacterCount}`,
          detail: `${preview.syntheticVariantCount} synthetic variant${
            preview.syntheticVariantCount === 1 ? "" : "s"
          } included`,
        },
        {
          label: "Required picks",
          value: `${preview.requiredCharacterCount}`,
          detail: `${setup.teamSize} per player × 2 players`,
        },
        {
          label: "Missing",
          value: `${preview.shortfall}`,
          detail:
            preview.shortfall === 0
              ? "Every roster slot is covered"
              : "More eligible characters needed",
        },
      ];

  return (
    <section
      aria-labelledby="pool-preview-heading"
      className={`surface-bright relative overflow-hidden rounded-[2rem] p-6 sm:p-7 ${className}`}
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

      <div className="relative flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-display text-[0.6rem] font-bold uppercase tracking-[0.28em] text-ink-on-bright/45">
            Pool check
          </p>
          <h3
            id="pool-preview-heading"
            className="mt-1.5 font-display text-2xl font-extrabold uppercase leading-none tracking-[0.03em] text-ink-on-bright"
          >
            Character pool preview
          </h3>
        </div>
        <div role="status" aria-live="polite">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[0.58rem] font-bold uppercase tracking-[0.13em] ${statusTone}`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                previewReady
                  ? "bg-emerald-500"
                  : emptyPool
                    ? "bg-rose-500"
                    : "bg-amber-500"
              }`}
            />
            {statusLabel}
          </span>
        </div>
      </div>

      <div className="relative mt-5 flex flex-wrap gap-2">
        <span className="inline-flex items-center gap-2 rounded-full border border-ink-on-bright/10 bg-white/65 px-3 py-1.5 text-[0.6rem] font-bold uppercase tracking-[0.13em] text-ink-on-bright/70">
          <span
            className="h-2 w-2 rounded-full"
            style={{ background: universe.accent }}
          />
          {preview.universeName}
        </span>
        <span
          className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[0.6rem] font-bold uppercase tracking-[0.13em] ${
            needsFranchise
              ? "border-amber-600/25 bg-amber-50/80 text-amber-950"
              : "border-ink-on-bright/10 bg-white/65 text-ink-on-bright/70"
          }`}
        >
          {franchiseLabel}
        </span>
        <span className="inline-flex items-center gap-2 rounded-full border border-ink-on-bright/10 bg-white/65 px-3 py-1.5 text-[0.6rem] font-bold uppercase tracking-[0.13em] text-ink-on-bright/70">
          {categoryLabel}
        </span>
        <span className="inline-flex items-center gap-2 rounded-full border border-ink-on-bright/10 bg-white/65 px-3 py-1.5 text-[0.6rem] font-bold uppercase tracking-[0.13em] text-ink-on-bright/70">
          {setup.teamSize} per player
        </span>
      </div>

      <dl className="relative mt-5 grid grid-cols-2 gap-2.5 sm:gap-3">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="rounded-2xl border border-ink-on-bright/10 bg-white/65 px-3.5 py-3.5 sm:px-4"
          >
            <dt className="font-display text-[0.52rem] font-bold uppercase tracking-[0.15em] text-ink-on-bright/50 sm:text-[0.56rem]">
              {stat.label}
            </dt>
            <dd
              className={`mt-1.5 font-display text-2xl font-extrabold leading-none ${
                stat.label === "Missing" && preview.shortfall > 0
                  ? "text-amber-700"
                  : "text-ink-on-bright"
              }`}
            >
              {stat.value}
            </dd>
            <dd className="mt-1.5 text-[0.66rem] leading-relaxed text-ink-on-bright/55">
              {stat.detail}
            </dd>
          </div>
        ))}
      </dl>

      {previewReady ? (
        <div className="relative mt-5 rounded-2xl border border-emerald-600/15 bg-emerald-50/80 px-4 py-3.5">
          <p className="text-sm font-semibold text-emerald-950">
            Pool ready: {preview.runtimeCharacterCount} eligible runtime
            characters cover all {preview.requiredCharacterCount} required picks.
          </p>
          <p className="mt-1 text-xs leading-relaxed text-emerald-950/65">
            Canonical counts include only original roster entries; runtime
            counts add synthetic variants. Passes return characters to the pool
            and do not reduce the required total.
          </p>
        </div>
      ) : (
        <div
          role="alert"
          className={`relative mt-5 rounded-2xl border px-4 py-3.5 ${
            emptyPool
              ? "border-rose-600/20 bg-rose-50/85"
              : "border-amber-600/25 bg-amber-50/85"
          }`}
        >
          {needsFranchise ? (
            <>
              <p className="text-sm font-semibold text-amber-950">
                Select an available {universe.name} franchise to scope the draft
                pool before starting.
              </p>
              <p className="mt-1 text-xs leading-relaxed text-amber-950/70">
                Pool counts stay pending until a franchise or full-universe
                option is selected. Starting the draft remains blocked.
              </p>
            </>
          ) : (
            <>
              <p
                className={`text-sm font-semibold ${
                  emptyPool ? "text-rose-950" : "text-amber-950"
                }`}
              >
                {emptyPool
                  ? `Empty pool: no eligible runtime characters match ${categoryLabel} for this scope.`
                  : `Not enough characters: this setup is short by ${preview.shortfall} eligible runtime character${
                      preview.shortfall === 1 ? "" : "s"
                    }.`}
              </p>
              {!emptyPool && (
                <p className="mt-1 text-xs leading-relaxed text-amber-950/75">
                  Add at least {preview.shortfall} more eligible runtime
                  character{preview.shortfall === 1 ? "" : "s"} by selecting a
                  larger pool, changing the category in Rules, or reducing team
                  size. Starting the draft remains blocked until the shortfall
                  reaches 0.
                </p>
              )}
              {preview.reason && (
                <p className="mt-2 text-[0.68rem] leading-relaxed text-ink-on-bright/55">
                  {preview.reason}
                </p>
              )}
            </>
          )}
        </div>
      )}
    </section>
  );
}
