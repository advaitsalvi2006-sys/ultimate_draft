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
