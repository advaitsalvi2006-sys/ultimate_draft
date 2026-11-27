type LogoProps = {
  className?: string;
  compact?: boolean;
};

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      role="img"
      aria-label="Ultimate Draft emblem"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id="ud-mark-a" x1="4" y1="4" x2="44" y2="44">
          <stop stopColor="#a78bfa" />
          <stop offset="0.55" stopColor="#7c5cf6" />
          <stop offset="1" stopColor="#22d3ee" />
        </linearGradient>
        <linearGradient id="ud-mark-b" x1="16" y1="12" x2="34" y2="36">
          <stop stopColor="#fbbf24" />
          <stop offset="1" stopColor="#f97316" />
        </linearGradient>
      </defs>

      <path
        d="M24 2.5 42.5 13v22L24 45.5 5.5 35V13L24 2.5Z"
        stroke="url(#ud-mark-a)"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />

      <path
        d="M24 8.5 37.5 16v16L24 39.5 10.5 32V16L24 8.5Z"
        fill="url(#ud-mark-a)"
        fillOpacity="0.1"
        stroke="url(#ud-mark-a)"
        strokeOpacity="0.45"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />

      <path
        d="M15 31.5 24 13l9 18.5"
        stroke="url(#ud-mark-b)"
        strokeWidth="3.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      <path
        d="M19.2 24.5h9.6"
        stroke="#eef1fb"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeOpacity="0.92"
      />

      <circle cx="24" cy="35" r="2.1" fill="#22d3ee" />
    </svg>
  );
}

export function Logo({ className, compact = false }: LogoProps) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className ?? ""}`}>
      <LogoMark className="h-9 w-9 shrink-0 drop-shadow-[0_0_14px_rgba(139,92,246,0.45)]" />
      {!compact && (
        <span className="flex flex-col leading-none">
          <span className="font-display text-[1.35rem] font-extrabold tracking-[0.14em] text-white">
            ULTIMATE
          </span>
          <span className="font-display text-[1.05rem] font-bold tracking-[0.42em] text-white/55">
            DRAFT
          </span>
        </span>
      )}
    </span>
  );
}
