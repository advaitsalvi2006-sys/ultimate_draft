"use client";

import { useDraftSetup } from "@/components/draft/draft-setup-context";
import {
  CheckGlyph,
  CpuGlyph,
  GlobeGlyph,
  TrophyGlyph,
  UsersGlyph,
} from "@/components/ui/glyphs";
import { Pill } from "@/components/ui/primitives";
import { DRAFT_MODES } from "@/lib/draft-modes";

const GLYPHS = {
  users: UsersGlyph,
  cpu: CpuGlyph,
  globe: GlobeGlyph,
  trophy: TrophyGlyph,
} as const;

export function ModeSelector() {
  const { setup, update } = useDraftSetup();
  const selected = DRAFT_MODES.find((mode) => mode.id === setup.mode);

  return (
    <div className="grid gap-8 lg:grid-cols-[1.45fr_0.95fr]">
      <div className="grid gap-4 sm:grid-cols-2">
        {DRAFT_MODES.map((mode) => {
          const Glyph = GLYPHS[mode.glyph];
          const isSelected = mode.id === setup.mode;
          const locked = mode.status === "coming-soon";

          return (
            <button
              key={mode.id}
              type="button"
              disabled={locked}
              aria-pressed={isSelected}
              onClick={() => update({ mode: mode.id })}
              className={`group relative overflow-hidden rounded-3xl border p-7 text-left transition-all duration-400 ${
                locked
                  ? "cursor-not-allowed border-white/8 bg-white/[0.015] opacity-70"
                  : isSelected
                    ? "-translate-y-1 bg-white/[0.07]"
                    : "border-white/10 bg-white/[0.03] hover:-translate-y-1 hover:border-white/20 hover:bg-white/[0.055]"
              }`}
              style={
                isSelected
                  ? {
                      borderColor: `${mode.accent}99`,
                      boxShadow: `0 26px 60px -30px ${mode.accent}, inset 0 0 0 1px ${mode.accent}22`,
                    }
                  : undefined
              }
            >
              <span
                className={`pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full blur-[55px] transition-opacity duration-500 ${
                  isSelected ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                }`}
                style={{ background: mode.accent }}
              />

              {isSelected && (
                <span
                  className="pointer-events-none absolute inset-x-0 top-0 h-px"
                  style={{
                    background: `linear-gradient(90deg, transparent, ${mode.accent2}, transparent)`,
                  }}
                />
              )}

              <span className="relative flex items-start justify-between gap-3">
                <span
                  className="flex h-12 w-12 items-center justify-center rounded-2xl border transition-transform duration-400 group-hover:scale-110"
                  style={{
                    background: `linear-gradient(140deg, ${mode.accent}33, ${mode.accent2}1a)`,
                    borderColor: `${mode.accent}55`,
                    color: mode.accent2,
                  }}
                >
                  <Glyph className="h-6 w-6" />
                </span>

                {locked ? (
                  <span className="inline-flex items-center rounded-full border border-amber-300/30 bg-amber-300/10 px-2.5 py-1 text-[0.58rem] font-bold uppercase tracking-[0.16em] text-amber-200">
                    Coming soon
                  </span>
                ) : (
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[0.58rem] font-bold uppercase tracking-[0.16em] transition-colors ${
                      isSelected
                        ? "border-transparent text-white"
                        : "border-white/10 bg-white/[0.03] text-white/35"
                    }`}
                    style={
                      isSelected
                        ? {
                            background: `${mode.accent}33`,
                            borderColor: `${mode.accent}88`,
                          }
                        : undefined
                    }
                  >
                    {isSelected && <CheckGlyph className="h-3 w-3" />}
                    {isSelected ? "Selected" : "Select"}
                  </span>
                )}
              </span>

              <span className="relative mt-5 block">
                <span className="font-display text-xl font-extrabold uppercase tracking-[0.04em] text-white">
                  {mode.name}
                </span>
                <span className="mt-1.5 block text-sm leading-relaxed text-white/45">
                  {mode.description}
                </span>
              </span>

              <span className="relative mt-4 block border-t border-white/8 pt-4 text-xs leading-relaxed text-white/35">
                {mode.setupNote}
              </span>
            </button>
          );
        })}
      </div>

      <aside className="relative overflow-hidden rounded-3xl border border-white/10 bg-linear-to-b from-white/[0.05] to-transparent p-7 sm:p-8">
        <div className="flex items-center gap-2.5">
          <Pill tone="cyan">{selected?.short ?? "—"}</Pill>
          <span className="font-display text-[0.68rem] font-bold uppercase tracking-[0.28em] text-white/45">
            Current mode
          </span>
        </div>

        <h3 className="mt-5 font-display text-3xl font-extrabold uppercase tracking-[0.02em] text-white">
          {selected?.name}
        </h3>

        <p className="mt-4 text-sm leading-relaxed text-white/55">
          {selected?.description}
        </p>

        <div className="mt-7 space-y-3 border-t border-white/8 pt-6">
          {[
            {
              label: "Seats",
              value:
                selected?.id === "cpu"
                  ? "You vs the machine"
                  : selected?.id === "local"
                    ? "Two named players"
                    : "Waiting on accounts",
            },
            {
              label: "Setup asks for",
              value:
                selected?.id === "cpu"
                  ? "Player name and CPU difficulty"
                  : selected?.id === "local"
                    ? "Both player names"
                    : "Locked until the mode ships",
            },
            {
              label: "Status",
              value:
                selected?.status === "coming-soon"
                  ? "Coming soon, not playable"
                  : "Ready to configure",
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
      </aside>
    </div>
  );
}
