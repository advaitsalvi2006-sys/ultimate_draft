"use client";

import type { ReactNode } from "react";

export type SegmentOption<T extends string | number> = {
  value: T;
  label: string;
  blurb?: string;
};

export function FieldLabel({
  children,
  hint,
  htmlFor,
}: {
  children: ReactNode;
  hint?: string;
  htmlFor?: string;
}) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-2">
      <label
        htmlFor={htmlFor}
        className="font-display text-[0.68rem] font-bold uppercase tracking-[0.28em] text-white/45"
      >
        {children}
      </label>
      {hint && <span className="text-xs text-white/30">{hint}</span>}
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
}: {
  label: string;
  hint?: string;
  value: T;
  options: SegmentOption<T>[];
  onChange: (value: T) => void;
  accent?: string;
  gridClass?: string;
}) {
  return (
    <div>
      <FieldLabel hint={hint}>{label}</FieldLabel>

      <div
        role="radiogroup"
        aria-label={label}
        className={`mt-3 grid gap-2.5 ${gridClass}`}
      >
        {options.map((option) => {
          const selected = option.value === value;

          return (
            <button
              key={String(option.value)}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => onChange(option.value)}
              className={`relative overflow-hidden rounded-2xl border px-4 py-3 text-left transition-all duration-300 ${
                selected
                  ? "border-transparent text-white"
                  : "border-white/10 bg-white/[0.025] text-white/55 hover:border-white/20 hover:bg-white/[0.06]"
              }`}
              style={
                selected
                  ? {
                      background: `linear-gradient(140deg, ${accent}38 0%, rgba(255,255,255,0.03) 100%)`,
                      borderColor: `${accent}99`,
                      boxShadow: `0 14px 38px -22px ${accent}`,
                    }
                  : undefined
              }
            >
              <span
                className="block font-display text-sm font-extrabold uppercase tracking-[0.12em]"
              >
                {option.label}
              </span>
              {option.blurb && (
                <span className="mt-1 block text-xs leading-relaxed text-white/40">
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
}) {
  const id = `field-${label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;

  return (
    <div>
      <FieldLabel htmlFor={id} hint={hint}>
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
        className={`mt-3 w-full rounded-2xl border bg-white/[0.035] px-5 py-3.5 text-base text-white transition-colors duration-200 placeholder:text-white/25 focus:bg-white/[0.06] focus:outline-none ${
          error ? "border-rose-400/60" : "border-white/12 focus:border-white/35"
        }`}
        style={error ? undefined : { caretColor: accent }}
      />

      {error && (
        <p className="mt-2 text-xs font-semibold tracking-[0.04em] text-rose-300">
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
}: {
  label: string;
  hint?: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
  accent?: string;
}) {
  const id = `stepper-${label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;

  return (
    <div>
      <FieldLabel htmlFor={id} hint={hint}>
        {label}
      </FieldLabel>

      <div className="mt-3 flex items-center gap-3">
        <button
          type="button"
          onClick={() => onChange(Math.max(min, value - 1))}
          disabled={value <= min}
          aria-label={`Decrease ${label.toLowerCase()}`}
          className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-white/12 bg-white/[0.045] font-display text-xl font-extrabold text-white transition-all duration-200 hover:-translate-y-0.5 hover:border-white/30 hover:bg-white/[0.09] disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:translate-y-0"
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
          onChange={(event) => {
            const parsed = Number.parseInt(event.target.value, 10);
            if (Number.isNaN(parsed)) {
              onChange(min);
              return;
            }
            onChange(Math.min(max, Math.max(min, parsed)));
          }}
          className="h-12 w-24 rounded-2xl border border-white/12 bg-white/[0.035] text-center font-display text-lg font-extrabold tracking-[0.08em] text-white transition-colors focus:border-white/35 focus:outline-none"
          style={{ caretColor: accent }}
        />

        <button
          type="button"
          onClick={() => onChange(Math.min(max, value + 1))}
          disabled={value >= max}
          aria-label={`Increase ${label.toLowerCase()}`}
          className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-white/12 bg-white/[0.045] font-display text-xl font-extrabold text-white transition-all duration-200 hover:-translate-y-0.5 hover:border-white/30 hover:bg-white/[0.09] disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:translate-y-0"
        >
          +
        </button>
      </div>
    </div>
  );
}
