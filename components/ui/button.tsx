import type { ButtonHTMLAttributes, ReactNode } from "react";

type Variant = "primary" | "secondary" | "ghost";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  children: ReactNode;
};

const styles: Record<Variant, string> = {
  primary:
    "relative overflow-hidden bg-linear-to-r from-violet-500 via-indigo-500 to-cyan-400 text-white shadow-[0_14px_40px_-14px_rgba(139,92,246,0.85)] hover:shadow-[0_18px_52px_-12px_rgba(34,211,238,0.7)] focus-visible:outline-cyan-200",
  secondary:
    "border border-white/14 bg-white/[0.045] text-white backdrop-blur-md hover:border-cyan-300/40 hover:bg-white/[0.08] focus-visible:outline-cyan-200",
  ghost:
    "text-white/60 hover:text-white focus-visible:outline-cyan-200",
};

export function Button({
  variant = "primary",
  className = "",
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      className={`group relative inline-flex min-h-12 items-center justify-center gap-2.5 rounded-full px-7 text-sm font-bold tracking-[0.08em] uppercase transition-all duration-300 hover:-translate-y-0.5 active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:translate-y-0 ${styles[variant]} ${className}`}
    >
      {variant === "primary" && (
        <span className="pointer-events-none absolute inset-0 -translate-x-full bg-linear-to-r from-transparent via-white/28 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
      )}
      <span className="relative z-10 inline-flex items-center gap-2.5">{children}</span>
    </button>
  );
}
