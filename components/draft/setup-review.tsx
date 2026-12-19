"use client";

import { useState } from "react";

import { useDraftSetup } from "@/components/draft/draft-setup-context";
import { PoolPreview } from "@/components/draft/pool-preview";
import { CheckGlyph } from "@/components/ui/glyphs";
import { FRANCHISE_MAP } from "@/lib/catalog/franchises";
import {
  CHARACTER_CATEGORIES,
  CPU_DIFFICULTIES,
  buildDraftConfig,
  serializeDraftConfig,
} from "@/lib/draft-config";
import { getDraftPoolPreview } from "@/lib/draft-pool-preview";
import { isFranchiseSelectionComplete } from "@/lib/draft-franchise";
import { DRAFT_MODE_MAP } from "@/lib/draft-modes";
import { UNIVERSE_MAP } from "@/lib/universes";

export function SetupReview() {
  const { setup, errors } = useDraftSetup();
  const [copied, setCopied] = useState(false);

  const universe = UNIVERSE_MAP[setup.universe];
  const franchise = setup.franchiseId
    ? FRANCHISE_MAP[setup.franchiseId]
    : undefined;
  const mode = DRAFT_MODE_MAP[setup.mode];
  const payload = serializeDraftConfig(setup);
  const preview = getDraftPoolPreview(buildDraftConfig(setup));
  const franchiseReady = isFranchiseSelectionComplete(setup);
  const hasErrors =
    !franchiseReady || Object.keys(errors).length > 0 || !preview.isSufficient;
  const poolIssue = !preview.isSufficient
    ? preview.runtimeCharacterCount === 0
      ? "Empty pool"
      : `Pool short by ${preview.shortfall}`
    : null;
  const statusLabel = !franchiseReady
    ? "Pick a franchise"
    : Object.keys(errors).length > 0
      ? "Needs attention"
      : poolIssue
        ? poolIssue
        : "Ready";
  const blockedActionLabel = !franchiseReady
    ? "Select a franchise to continue"
    : Object.keys(errors).length > 0
      ? "Fix setup errors to continue"
      : preview.runtimeCharacterCount === 0
        ? "Empty pool — adjust rules to continue"
        : poolIssue
          ? `Add ${preview.shortfall} eligible character${
              preview.shortfall === 1 ? "" : "s"
            } to continue`
          : "Resolve setup to enter";

  const rows = [
    {
      label: "Universe",
      value: universe.name,
      detail:
        setup.universe === "multiverse"
          ? "Every supported universe in the pool"
          : `${universe.roles.length} roles available`,
    },
    ...(franchise
      ? [
          {
            label: "Franchise",
            value: franchise.name,
            detail: "Scoped draft pool",
          },
        ]
      : []),
    {
      label: "Mode",
      value: mode.name,
      detail:
        setup.mode === "cpu"
          ? `CPU on ${
              CPU_DIFFICULTIES.find((item) => item.id === setup.cpuDifficulty)
                ?.label
            }`
          : setup.mode === "local"
            ? "Two players, one device"
            : "Not playable yet",
    },
    {
      label: "Player 1",
      value: setup.player1Name.trim() || "Not set",
      detail: "First seat",
    },
    {
      label: "Player 2",
      value:
        setup.mode === "local"
          ? setup.player2Name.trim() || "Not set"
          : setup.mode === "cpu"
            ? "Ultimate CPU"
            : "Not used",
      detail:
        setup.mode === "local"
          ? "Second seat"
          : setup.mode === "cpu"
            ? "Machine seat"
            : "No second seat in this mode",
    },
    {
      label: "Team size",
      value: `${setup.teamSize} characters`,
      detail: "Roster slots per player",
    },
    {
      label: "Passes",
      value: `${setup.passes}`,
      detail: "Rerolls allowed per player",
    },
    {
      label: "Category",
      value:
        CHARACTER_CATEGORIES.find((item) => item.id === setup.category)?.label ??
        "All",
      detail: "Draw pool filter",
    },
    {
      label: "Role",
      value: setup.role === "any" ? "Any role" : setup.role,
      detail: "Slot being drafted for",
    },
  ];

  async function copyPayload() {
    try {
      await navigator.clipboard.writeText(payload);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1.08fr_0.92fr]">
      <div className="space-y-4">
        <div className="surface-bright overflow-hidden rounded-[2rem]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink-on-bright/8 px-6 py-5">
            <h3 className="font-display text-lg font-extrabold uppercase tracking-[0.08em] text-ink-on-bright">
              Draft summary
            </h3>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[0.58rem] font-bold uppercase tracking-[0.14em] ${
                hasErrors
                  ? "border-amber-600/25 bg-amber-50/90 text-amber-950"
                  : "border-emerald-600/20 bg-emerald-50/90 text-emerald-900"
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  hasErrors ? "bg-amber-500" : "bg-emerald-500"
                }`}
              />
              {statusLabel}
            </span>
          </div>

          <dl className="divide-y divide-ink-on-bright/8">
            {rows.map((row) => (
              <div
                key={row.label}
                className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 px-6 py-4"
              >
                <div>
                  <dt className="font-display text-[0.62rem] font-bold uppercase tracking-[0.24em] text-ink-on-bright/45">
                    {row.label}
                  </dt>
                  <dd className="mt-1 text-base font-semibold text-ink-on-bright">
                    {row.value}
                  </dd>
                </div>
                <span className="text-xs text-ink-on-bright/45">
                  {row.detail}
                </span>
              </div>
            ))}
          </dl>
        </div>

        <PoolPreview />

        {(Object.keys(errors).length > 0 ||
          !franchiseReady ||
          !preview.isSufficient) && (
          <div className="rounded-[2rem] border border-rose-600/20 bg-rose-50/90 p-6">
            <p className="font-display text-[0.62rem] font-bold uppercase tracking-[0.28em] text-rose-900">
              Fix before the draft
            </p>
            <ul className="mt-4 space-y-2.5">
              {!franchiseReady && (
                <li className="flex items-start gap-3">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-500" />
                  <span className="text-sm text-rose-950/75">
                    Pick an available {universe.name} franchise before entering
                    the arena.
                  </span>
                </li>
              )}
              {franchiseReady && !preview.isSufficient && (
                <li className="flex items-start gap-3">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-500" />
                  <span className="text-sm text-rose-950/75">
                    {preview.runtimeCharacterCount === 0
                      ? "The selected scope and category filters leave no eligible runtime characters. Adjust category or team size in Rules."
                      : `The pool is short by ${preview.shortfall} eligible runtime character${
                          preview.shortfall === 1 ? "" : "s"
                        } for ${preview.requiredCharacterCount} required picks. Pick a larger pool, change category, or reduce team size.`}
                  </span>
                </li>
              )}
              {Object.entries(errors).map(([field, message]) => (
                <li key={field} className="flex items-start gap-3">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-500" />
                  <span className="text-sm text-rose-950/75">{message}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <div className="space-y-4">
        <div className="surface-bright rounded-[2rem] p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="font-display text-sm font-extrabold uppercase tracking-[0.16em] text-ink-on-bright/70">
              Arena payload
            </h3>
            <button
              type="button"
              onClick={copyPayload}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-ink-on-bright/12 bg-white/65 px-4 py-1.5 text-[0.6rem] font-bold uppercase tracking-[0.16em] text-ink-on-bright/60 transition-colors hover:border-brand-violet/35 hover:bg-white hover:text-ink-on-bright"
            >
              {copied && <CheckGlyph className="h-3.5 w-3.5" />}
              <span aria-live="polite">{copied ? "Copied" : "Copy"}</span>
            </button>
          </div>

          <pre className="mt-4 max-h-80 overflow-auto rounded-2xl border border-white/10 bg-[#0a1332] p-4 font-mono text-[0.68rem] leading-relaxed text-cyan-100/85">
            {payload}
          </pre>

          <p className="mt-4 text-xs leading-relaxed text-ink-on-bright/50">
            This is the exact object the Draft Arena will read. It is produced by{" "}
            <span className="font-mono text-ink-on-bright/70">
              buildDraftConfig(setup)
            </span>{" "}
            in{" "}
            <span className="font-mono text-ink-on-bright/70">
              lib/draft-config.ts
            </span>
            .
          </p>
        </div>

        <div className="surface-bright relative overflow-hidden rounded-[2rem] p-6">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-14 -top-14 h-44 w-44 rounded-full bg-cyan-400/25 blur-[58px]"
          />
          <p className="relative font-display text-[0.62rem] font-bold uppercase tracking-[0.28em] text-ink-on-bright/45">
            Draft Arena
          </p>
          <p className="relative mt-3 text-sm leading-relaxed text-ink-on-bright/65">
            The arena reads this payload, builds the character pool for the
            selected universe and franchise scope, and hands the board to the
            chosen mode. Everything you locked above carries straight into the
            first pick.
          </p>

          <div
            className={`relative mt-5 rounded-2xl border px-4 py-3.5 ${
              hasErrors
                ? "border-amber-600/25 bg-amber-50/80"
                : "border-emerald-600/20 bg-emerald-50/80"
            }`}
          >
            <p
              className={`font-display text-[0.6rem] font-bold uppercase tracking-[0.18em] ${
                hasErrors ? "text-amber-900" : "text-emerald-900"
              }`}
            >
              {hasErrors ? "Entry blocked" : "Ready to enter"}
            </p>
            <p
              className={`mt-1.5 text-xs leading-relaxed ${
                hasErrors ? "text-amber-950/70" : "text-emerald-950/70"
              }`}
            >
              {hasErrors
                ? blockedActionLabel
                : "Use Enter the Draft Arena below to carry this setup into the board."}
            </p>
          </div>
        </div>

        <div className="surface-bright rounded-[2rem] p-6">
          <p className="font-display text-[0.62rem] font-bold uppercase tracking-[0.28em] text-ink-on-bright/45">
            Handoff plan
          </p>
          <ol className="mt-4 space-y-3 text-sm text-ink-on-bright/65">
            {[
              "The arena opens this payload and builds the pool for the selected universe and franchise scope.",
              "The mode decides who picks next. Rules carry over unchanged.",
              "Team size, passes, category and role all control the draft itself.",
            ].map((line, index) => (
              <li key={line} className="flex gap-3">
                <span className="font-display text-xs font-extrabold tracking-[0.1em] text-brand-violet">
                  0{index + 1}
                </span>
                <span>{line}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}
