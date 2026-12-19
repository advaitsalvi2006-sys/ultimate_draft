import type { ButtonHTMLAttributes, ReactNode } from "react";

type Variant = "primary" | "secondary" | "ghost";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  children: ReactNode;
};

const styles: Record<Variant, string> = {
  primary:
    "button-primary hover:-translate-y-0.5 hover:brightness-110 active:translate-y-0 active:brightness-100",
  secondary:
    "button-secondary hover:-translate-y-0.5 hover:brightness-[1.03] active:translate-y-0",
  ghost:
    "button-ghost hover:bg-white/10 hover:text-ink",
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
      className={`group relative inline-flex min-h-12 items-center justify-center gap-2.5 overflow-hidden rounded-full px-7 text-sm font-bold tracking-[0.08em] uppercase transition-all duration-300 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0 disabled:hover:brightness-100 ${styles[variant]} ${className}`}
    >
      {variant === "primary" && (
        <span className="pointer-events-none absolute inset-0 -translate-x-full bg-linear-to-r from-transparent via-white/35 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
      )}
      <span className="relative z-10 inline-flex items-center gap-2.5">{children}</span>
    </button>
  );
}
