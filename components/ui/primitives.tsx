import type { ReactNode } from "react";

export function Eyebrow({
  children,
  className = "",
  tone = "dark",
}: {
  children: ReactNode;
  className?: string;
  tone?: "dark" | "light";
}) {
  const light = tone === "light";

  return (
    <span
      className={`inline-flex items-center gap-2.5 rounded-full border px-4 py-1.5 text-[0.68rem] font-bold uppercase tracking-[0.28em] backdrop-blur-md ${
        light
          ? "border-ink-on-bright/10 bg-white/75 text-ink-on-bright shadow-[0_12px_30px_-22px_rgba(18,23,51,0.7)]"
          : "border-white/18 bg-linear-to-r from-brand-violet/25 via-brand-blue/15 to-brand-cyan/20 text-ink shadow-[0_10px_28px_-20px_rgba(114,236,246,0.8)]"
      } ${className}`}
    >
      <span className="relative flex h-1.5 w-1.5">
        <span
          className={`absolute inline-flex h-full w-full animate-pulse-ring rounded-full ${
            light ? "bg-brand-violet" : "bg-brand-cyan-soft"
          }`}
        />
        <span
          className={`relative inline-flex h-1.5 w-1.5 rounded-full ${
            light
              ? "bg-brand-violet shadow-[0_0_12px_rgba(124,77,255,0.65)]"
              : "bg-brand-cyan-soft shadow-[0_0_12px_rgba(114,236,246,0.9)]"
          }`}
        />
      </span>
      {children}
    </span>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "center",
  tone = "dark",
  className = "",
}: {
  eyebrow: string;
  title: ReactNode;
  description?: string;
  align?: "center" | "left";
  tone?: "dark" | "light";
  className?: string;
}) {
  const alignment =
    align === "center" ? "items-center text-center mx-auto" : "items-start text-left";
  const light = tone === "light";

  return (
    <div className={`flex max-w-3xl flex-col ${alignment} ${className}`}>
      <span
        className={`font-display text-[0.72rem] font-bold uppercase tracking-[0.38em] ${
          light ? "text-[#5b36d6]" : "text-brand-cyan-soft"
        }`}
      >
        {eyebrow}
      </span>
      <h2
        className={`mt-4 font-display text-4xl font-extrabold uppercase leading-[0.92] tracking-[0.01em] sm:text-5xl lg:text-6xl ${
          light
            ? "text-ink-on-bright"
            : "text-ink drop-shadow-[0_12px_34px_rgba(4,9,32,0.45)]"
        }`}
      >
        {title}
      </h2>
      {description && (
        <p
          className={`mt-5 max-w-2xl text-balance-tight text-base leading-relaxed sm:text-lg ${
            light ? "text-ink-on-bright/70" : "text-ink-muted"
          }`}
        >
          {description}
        </p>
      )}
    </div>
  );
}

export function Pill({
  children,
  tone = "neutral",
  className = "",
}: {
  children: ReactNode;
  tone?: "neutral" | "violet" | "cyan" | "amber" | "live";
  className?: string;
}) {
  const tones = {
    neutral: "border-white/16 bg-white/10 text-ink-muted",
    violet: "border-violet-300/45 bg-violet-400/20 text-violet-100",
    cyan: "border-cyan-300/45 bg-cyan-400/18 text-cyan-50",
    amber: "border-amber-300/50 bg-amber-400/20 text-amber-100",
    live: "border-emerald-300/50 bg-emerald-400/18 text-emerald-50",
  } as const;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[0.62rem] font-bold uppercase tracking-[0.16em] shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] ${tones[tone]} ${className}`}
    >
      {children}
    </span>
  );
}

export function StatusPill({ status }: { status: "available" | "in-progress" | "planned" }) {
  if (status === "available") {
    return <Pill tone="live">Live</Pill>;
  }
  if (status === "in-progress") {
    return <Pill tone="cyan">In build</Pill>;
  }
  return <Pill tone="neutral">Planned</Pill>;
}
