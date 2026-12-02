type GlyphProps = {
  className?: string;
  strokeWidth?: number;
};

const base = {
  viewBox: "0 0 32 32",
  fill: "none",
  stroke: "currentColor",
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  xmlns: "http://www.w3.org/2000/svg",
};

export function ShieldGlyph({ className, strokeWidth = 1.7 }: GlyphProps) {
  return (
    <svg {...base} strokeWidth={strokeWidth} className={className} aria-hidden="true">
      <path d="M16 3.5 26 7.5v9c0 6-4.4 10.2-10 12-5.6-1.8-10-6-10-12v-9l10-4Z" />
      <path d="M11.5 16.5 15 20l6-7" />
    </svg>
  );
}

export function BoltGlyph({ className, strokeWidth = 1.7 }: GlyphProps) {
  return (
    <svg {...base} strokeWidth={strokeWidth} className={className} aria-hidden="true">
      <path d="M18.5 3.5 8 18h6l-1.5 10.5L24 13.5h-6.5l1-10Z" />
    </svg>
  );
}

export function SparkGlyph({ className, strokeWidth = 1.7 }: GlyphProps) {
  return (
    <svg {...base} strokeWidth={strokeWidth} className={className} aria-hidden="true">
      <path d="M16 3.5c.9 6.4 4.1 9.6 10.5 10.5-6.4.9-9.6 4.1-10.5 10.5-.9-6.4-4.1-9.6-10.5-10.5C11.9 13.1 15.1 9.9 16 3.5Z" />
      <path d="M25.5 22.5c.4 2.3 1.7 3.6 4 4-2.3.4-3.6 1.7-4 4-.4-2.3-1.7-3.6-4-4 2.3-.4 3.6-1.7 4-4Z" />
    </svg>
  );
}

export function BubblesGlyph({ className, strokeWidth = 1.7 }: GlyphProps) {
  return (
    <svg {...base} strokeWidth={strokeWidth} className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="8.5" />
      <circle cx="12" cy="12" r="3" />
      <path d="M12 3.5v5.5M12 15v5.5M3.5 12H9M15 12h5.5" />
    </svg>
  );
}

export function ClapperGlyph({ className, strokeWidth = 1.7 }: GlyphProps) {
  return (
    <svg {...base} strokeWidth={strokeWidth} className={className} aria-hidden="true">
      <rect x="3.5" y="9" width="25" height="19" rx="3" />
      <path d="M4.5 9 22 3.5l1.8 5.2" />
      <path d="M10.5 9 12.5 4.5M17 9l2-4.5" />
      <path d="M3.5 15.5h25" />
    </svg>
  );
}

export function PadGlyph({ className, strokeWidth = 1.7 }: GlyphProps) {
  return (
    <svg {...base} strokeWidth={strokeWidth} className={className} aria-hidden="true">
      <path d="M10 6.5h12a6 6 0 0 1 5.9 7.2l-1.1 6.2a4 4 0 0 1-7 1.9l-2-2.3h-3.6l-2 2.3a4 4 0 0 1-7-1.9l-1.1-6.2A6 6 0 0 1 10 6.5Z" />
      <path d="M9 14v4M7 16h4M21.5 14.5h.01M24 17h.01" />
    </svg>
  );
}

export function ArrowGlyph({ className, strokeWidth = 1.8 }: GlyphProps) {
  return (
    <svg {...base} strokeWidth={strokeWidth} className={className} aria-hidden="true">
      <path d="M5 16h21" />
      <path d="M19 9l7 7-7 7" />
    </svg>
  );
}

export function ChevronGlyph({ className, strokeWidth = 1.8 }: GlyphProps) {
  return (
    <svg {...base} strokeWidth={strokeWidth} className={className} aria-hidden="true">
      <path d="M8 11l8 8 8-8" />
    </svg>
  );
}

export function MenuGlyph({ className, strokeWidth = 1.8 }: GlyphProps) {
  return (
    <svg {...base} strokeWidth={strokeWidth} className={className} aria-hidden="true">
      <path d="M4 9h24M4 16h24M4 23h24" />
    </svg>
  );
}

export function CloseGlyph({ className, strokeWidth = 1.8 }: GlyphProps) {
  return (
    <svg {...base} strokeWidth={strokeWidth} className={className} aria-hidden="true">
      <path d="M7 7l18 18M25 7L7 25" />
    </svg>
  );
}

export function CrosshairGlyph({ className, strokeWidth = 1.7 }: GlyphProps) {
  return (
    <svg {...base} strokeWidth={strokeWidth} className={className} aria-hidden="true">
      <circle cx="16" cy="16" r="8.5" />
      <path d="M16 2.5v6M16 23.5v6M2.5 16h6M23.5 16h6" />
      <circle cx="16" cy="16" r="2.2" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function LayersGlyph({ className, strokeWidth = 1.7 }: GlyphProps) {
  return (
    <svg {...base} strokeWidth={strokeWidth} className={className} aria-hidden="true">
      <path d="M16 3.5 29 10.5 16 17.5 3 10.5 16 3.5Z" />
      <path d="M3 17.5 16 24.5l13-7" />
      <path d="M3 23 16 30l13-7" />
    </svg>
  );
}

export function UsersGlyph({ className, strokeWidth = 1.7 }: GlyphProps) {
  return (
    <svg {...base} strokeWidth={strokeWidth} className={className} aria-hidden="true">
      <circle cx="11" cy="11" r="4.5" />
      <path d="M3.5 25c0-4.1 3.4-7.5 7.5-7.5s7.5 3.4 7.5 7.5" />
      <path d="M21 8.2a4.5 4.5 0 0 1 0 8.6" />
      <path d="M23 18.2c3 .8 5.2 3.4 5.5 6.8" />
    </svg>
  );
}

export function CpuGlyph({ className, strokeWidth = 1.7 }: GlyphProps) {
  return (
    <svg {...base} strokeWidth={strokeWidth} className={className} aria-hidden="true">
      <rect x="9" y="9" width="14" height="14" rx="3" />
      <rect x="13.5" y="13.5" width="5" height="5" rx="1" />
      <path d="M13 9V4.5M19 9V4.5M13 27.5V23M19 27.5V23M9 13H4.5M9 19H4.5M27.5 13H23M27.5 19H23" />
    </svg>
  );
}

export function GlobeGlyph({ className, strokeWidth = 1.7 }: GlyphProps) {
  return (
    <svg {...base} strokeWidth={strokeWidth} className={className} aria-hidden="true">
      <circle cx="16" cy="16" r="12.5" />
      <path d="M3.5 16h25" />
      <path d="M16 3.5c3.6 3.6 5.4 7.8 5.4 12.5S19.6 24.9 16 28.5c-3.6-3.6-5.4-7.8-5.4-12.5S12.4 7.1 16 3.5Z" />
    </svg>
  );
}

export function TrophyGlyph({ className, strokeWidth = 1.7 }: GlyphProps) {
  return (
    <svg {...base} strokeWidth={strokeWidth} className={className} aria-hidden="true">
      <path d="M10 4.5h12v7.5a6 6 0 0 1-12 0V4.5Z" />
      <path d="M10 6.5H6.5v2.5a4.5 4.5 0 0 0 4.5 4.5M22 6.5h3.5V9a4.5 4.5 0 0 1-4.5 4.5" />
      <path d="M16 18v4.5M11 27.5h10M13 22.5h6l2 5H11l2-5Z" />
    </svg>
  );
}

export function CheckGlyph({ className, strokeWidth = 2 }: GlyphProps) {
  return (
    <svg {...base} strokeWidth={strokeWidth} className={className} aria-hidden="true">
      <path d="M6.5 16.5 13 23l12.5-14" />
    </svg>
  );
}
