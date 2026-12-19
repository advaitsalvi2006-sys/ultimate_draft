"use client";

import type { KeyboardEvent, ReactNode } from "react";

export type ControlTone = "dark" | "light";

export type SegmentOption<T extends string | number> = {
  value: T;
  label: string;
  blurb?: string;
};

const RADIO_KEYS = [
  "ArrowRight",
  "ArrowDown",
  "ArrowLeft",
  "ArrowUp",
  "Home",
  "End",
];

function moveRadioFocus(event: KeyboardEvent<HTMLButtonElement>) {
  if (!RADIO_KEYS.includes(event.key)) {
    return;
  }

  const group = event.currentTarget.closest('[role="radiogroup"]');
  const radios = Array.from(
    group?.querySelectorAll<HTMLButtonElement>('[role="radio"]') ?? [],
  );
  const currentIndex = radios.indexOf(event.currentTarget);

  if (currentIndex === -1 || radios.length === 0) {
    return;
  }

  event.preventDefault();

  const lastIndex = radios.length - 1;
  const nextIndex =
    event.key === "Home"
      ? 0
      : event.key === "End"
        ? lastIndex
        : event.key === "ArrowRight" || event.key === "ArrowDown"
          ? currentIndex === lastIndex
            ? 0
            : currentIndex + 1
          : currentIndex === 0
            ? lastIndex
            : currentIndex - 1;
  const next = radios[nextIndex];

  if (!next) {
    return;
  }

  next.focus();
  next.click();
}

export function FieldLabel({
  children,
  hint,
  hintId,
  htmlFor,
  tone = "dark",
}: {
  children: ReactNode;
  hint?: string;
  hintId?: string;
  htmlFor?: string;
  tone?: ControlTone;
}) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-2">
      <label
        htmlFor={htmlFor}
        className={`font-display text-[0.68rem] font-bold uppercase tracking-[0.28em] ${
          tone === "light" ? "text-ink-on-bright/60" : "text-ink-muted"
        }`}
      >
        {children}
      </label>
      {hint && (
        <span
          id={hintId}
          className={`text-xs ${
            tone === "light" ? "text-ink-on-bright/45" : "text-ink-faint"
          }`}
        >
          {hint}
        </span>
      )}
    </div>
  );
}

export function SegmentedControl<T extends string | number>({
  label,
  hint,
  value,
  options,
  onChange,
  accent = "#8b5cf6",
  gridClass = "grid-cols-2 sm:grid-cols-4",
  tone = "dark",
}: {
  label: string;
  hint?: string;
  value: T;
  options: SegmentOption<T>[];
  onChange: (value: T) => void;
  accent?: string;
  gridClass?: string;
  tone?: ControlTone;
}) {
  const selectedIndex = options.findIndex((option) => option.value === value);

  return (
    <div>
      <FieldLabel hint={hint} tone={tone}>
        {label}
      </FieldLabel>

      <div
        role="radiogroup"
        aria-label={label}
        className={`mt-3 grid gap-2.5 ${gridClass}`}
      >
        {options.map((option, index) => {
          const selected = option.value === value;

          return (
            <button
              key={String(option.value)}
              type="button"
              role="radio"
              aria-checked={selected}
              tabIndex={selected || (selectedIndex === -1 && index === 0) ? 0 : -1}
              onClick={() => onChange(option.value)}
              onKeyDown={moveRadioFocus}
              className={`relative overflow-hidden rounded-2xl border px-4 py-3 text-left transition-all duration-300 ${
                selected
                  ? `border-transparent shadow-card ${
                      tone === "light"
                        ? "text-ink-on-bright"
                        : "text-white"
                    }`
                  : tone === "light"
                    ? "border-ink-on-bright/10 bg-white/65 text-ink-on-bright/65 hover:border-brand-violet/35 hover:bg-white"
                    : "border-white/16 bg-white/[0.045] text-ink-muted hover:border-cyan-200/40 hover:bg-white/[0.08]"
              }`}
              style={
                selected
                  ? {
                      background:
                        tone === "light"
                          ? `linear-gradient(140deg, ${accent}22 0%, rgba(255,255,255,0.88) 100%)`
                          : `linear-gradient(140deg, ${accent}38 0%, rgba(255,255,255,0.03) 100%)`,
                      borderColor: `${accent}99`,
                      boxShadow: `0 14px 38px -22px ${accent}`,
                    }
                  : undefined
              }
            >
              <span className="block font-display text-sm font-extrabold uppercase tracking-[0.12em]">
                {option.label}
              </span>
              {option.blurb && (
                <span
                  className={`mt-1 block text-xs leading-relaxed ${
                    selected
                      ? tone === "light"
                        ? "text-ink-on-bright/70"
                        : "text-white/80"
                      : tone === "light"
                        ? "text-ink-on-bright/45"
                        : "text-ink-faint"
                  }`}
                >
                  {option.blurb}
                </span>
              )}
              {selected && (
                <span
                  className="pointer-events-none absolute inset-x-0 top-0 h-px"
                  style={{
                    background: `linear-gradient(90deg, transparent, ${accent}, transparent)`,
                  }}
                />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function TextField({
  label,
  hint,
  value,
  onChange,
  onBlur,
  placeholder,
  error,
  maxLength = 24,
  autoComplete = "off",
  accent = "#8b5cf6",
  tone = "dark",
}: {
  label: string;
  hint?: string;
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  placeholder?: string;
  error?: string;
  maxLength?: number;
  autoComplete?: string;
  accent?: string;
  tone?: ControlTone;
}) {
  const id = `field-${label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy =
    [hintId, errorId].filter((item): item is string => Boolean(item)).join(" ") ||
    undefined;

  return (
    <div>
      <FieldLabel htmlFor={id} hint={hint} hintId={hintId} tone={tone}>
        {label}
      </FieldLabel>

      <input
        id={id}
        type="text"
        value={value}
        maxLength={maxLength}
        autoComplete={autoComplete}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        onBlur={onBlur}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={`mt-3 w-full rounded-2xl border px-5 py-3.5 text-base transition-all duration-200 focus:ring-4 ${
          tone === "light"
            ? `bg-white/80 text-ink-on-bright shadow-[inset_0_1px_0_rgba(255,255,255,0.9)] placeholder:text-ink-on-bright/35 focus:bg-white focus:ring-brand-violet/15 ${
                error
                  ? "border-rose-500/70"
                  : "border-ink-on-bright/15 focus:border-brand-violet/60"
              }`
            : `bg-[#0a1332]/55 text-ink shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] placeholder:text-ink-faint/70 focus:bg-[#0d183c]/80 focus:ring-brand-cyan/15 ${
                error
                  ? "border-rose-400/70"
                  : "border-white/18 focus:border-brand-cyan-soft/70"
              }`
        }`}
        style={{ caretColor: accent }}
      />

      {error && (
        <p
          id={errorId}
          role="alert"
          className={`mt-2 text-xs font-semibold tracking-[0.04em] ${
            tone === "light" ? "text-rose-700" : "text-rose-300"
          }`}
        >
          {error}
        </p>
      )}
    </div>
  );
}

export function NumberStepper({
  label,
  hint,
  value,
  min,
  max,
  onChange,
  accent = "#8b5cf6",
  tone = "dark",
}: {
  label: string;
  hint?: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
  accent?: string;
  tone?: ControlTone;
}) {
  const id = `stepper-${label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
  const hintId = hint ? `${id}-hint` : undefined;

  return (
    <div>
      <FieldLabel htmlFor={id} hint={hint} hintId={hintId} tone={tone}>
        {label}
      </FieldLabel>

      <div className="mt-3 flex items-center gap-3">
        <button
          type="button"
          onClick={() => onChange(Math.max(min, value - 1))}
          disabled={value <= min}
          aria-label={`Decrease ${label.toLowerCase()}`}
          className={`inline-flex h-12 w-12 items-center justify-center rounded-2xl border font-display text-xl font-extrabold transition-all duration-200 hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:translate-y-0 ${
            tone === "light"
              ? "border-ink-on-bright/15 bg-white/75 text-ink-on-bright shadow-[inset_0_1px_0_rgba(255,255,255,0.9)] hover:border-brand-violet/40 hover:bg-white"
              : "border-white/18 bg-white/[0.07] text-ink shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] hover:border-brand-cyan-soft/60 hover:bg-white/[0.12]"
          }`}
        >
          −
        </button>

        <input
          id={id}
          type="number"
          inputMode="numeric"
          value={value}
          min={min}
          max={max}
          aria-describedby={hintId}
          onChange={(event) => {
            const parsed = Number.parseInt(event.target.value, 10);
            if (Number.isNaN(parsed)) {
              onChange(min);
              return;
            }
            onChange(Math.min(max, Math.max(min, parsed)));
          }}
          className={`h-12 w-24 rounded-2xl border text-center font-display text-lg font-extrabold tracking-[0.08em] transition-all focus:ring-4 ${
            tone === "light"
              ? "border-ink-on-bright/15 bg-white/80 text-ink-on-bright focus:border-brand-violet/60 focus:bg-white focus:ring-brand-violet/15"
              : "border-white/18 bg-[#0a1332]/55 text-ink focus:border-brand-cyan-soft/70 focus:bg-[#0d183c]/80 focus:ring-brand-cyan/15"
          }`}
          style={{ caretColor: accent }}
        />

        <button
          type="button"
          onClick={() => onChange(Math.min(max, value + 1))}
          disabled={value >= max}
          aria-label={`Increase ${label.toLowerCase()}`}
          className={`inline-flex h-12 w-12 items-center justify-center rounded-2xl border font-display text-xl font-extrabold transition-all duration-200 hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:translate-y-0 ${
            tone === "light"
              ? "border-ink-on-bright/15 bg-white/75 text-ink-on-bright shadow-[inset_0_1px_0_rgba(255,255,255,0.9)] hover:border-brand-violet/40 hover:bg-white"
              : "border-white/18 bg-white/[0.07] text-ink shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] hover:border-brand-cyan-soft/60 hover:bg-white/[0.12]"
          }`}
        >
          +
        </button>
      </div>
    </div>
  );
}
