import type { ReactNode } from "react";

export function Eyebrow({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-2.5 rounded-full border border-white/12 bg-white/[0.045] px-4 py-1.5 text-[0.68rem] font-semibold uppercase tracking-[0.3em] text-white/70 backdrop-blur-md ${className}`}
    >
      <span className="relative flex h-1.5 w-1.5">
        <span className="absolute inline-flex h-full w-full animate-pulse-ring rounded-full bg-cyan-300" />
        <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-cyan-300" />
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
  className = "",
}: {
  eyebrow: string;
  title: ReactNode;
  description?: string;
  align?: "center" | "left";
  className?: string;
}) {
  const alignment =
    align === "center" ? "items-center text-center mx-auto" : "items-start text-left";

  return (
    <div className={`flex max-w-3xl flex-col ${alignment} ${className}`}>
      <span className="font-display text-[0.72rem] font-bold uppercase tracking-[0.38em] text-cyan-300/85">
        {eyebrow}
      </span>
      <h2 className="mt-4 font-display text-4xl font-extrabold uppercase leading-[0.94] tracking-[0.01em] text-white sm:text-5xl lg:text-6xl">
        {title}
      </h2>
      {description && (
        <p className="mt-5 max-w-2xl text-balance-tight text-base leading-relaxed text-white/55 sm:text-lg">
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
    neutral: "border-white/12 bg-white/[0.05] text-white/60",
    violet: "border-violet-400/30 bg-violet-400/10 text-violet-200",
    cyan: "border-cyan-300/30 bg-cyan-300/10 text-cyan-200",
    amber: "border-amber-300/30 bg-amber-300/10 text-amber-200",
    live: "border-emerald-400/30 bg-emerald-400/10 text-emerald-300",
  } as const;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[0.62rem] font-bold uppercase tracking-[0.16em] ${tones[tone]} ${className}`}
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
