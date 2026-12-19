import type { CSSProperties } from "react";

import {
  BoltGlyph,
  BubblesGlyph,
  ClapperGlyph,
  LayersGlyph,
  PadGlyph,
  ShieldGlyph,
  SparkGlyph,
} from "@/components/ui/glyphs";
import type { Universe } from "@/lib/universes";

const GLYPHS = {
  shield: ShieldGlyph,
  bolt: BoltGlyph,
  spark: SparkGlyph,
  bubbles: BubblesGlyph,
  clapper: ClapperGlyph,
  pad: PadGlyph,
  layers: LayersGlyph,
} as const;

function ArtworkDecor({ id }: { id: Universe["id"] }) {
  if (id === "marvel") {
    return (
      <>
        <span className="universe-art-burst absolute inset-0" />
        <span className="universe-art-beams absolute inset-0" />
        <span className="absolute -bottom-8 -left-4 h-24 w-24 rotate-12 rounded-[1.7rem] border-[5px] border-white/15 bg-white/[0.05]" />
      </>
    );
  }

  if (id === "dc") {
    return (
      <>
        <span className="universe-art-rings absolute inset-0" />
        <span className="universe-art-skyline absolute inset-x-0 bottom-0 h-[60%]" />
      </>
    );
  }

  if (id === "anime") {
    return (
      <>
        <span className="universe-art-sun absolute right-[15%] top-[15%] h-20 w-20 rounded-full opacity-85" />
        <span className="universe-art-slash absolute inset-0" />
        <span className="absolute right-[30%] top-[24%] h-2.5 w-2.5 rotate-45 rounded-[2px] bg-white/40" />
        <span className="absolute right-[8%] top-[58%] h-2 w-2 rotate-45 rounded-[2px] bg-pink-100/45" />
        <span className="absolute right-[38%] top-[68%] h-1.5 w-1.5 rotate-45 rounded-[2px] bg-white/35" />
      </>
    );
  }

  if (id === "cartoons") {
    return (
      <>
        <span className="absolute right-[13%] top-[14%] h-16 w-16 rounded-full border-[6px] border-white/25 bg-white/10" />
        <span className="absolute right-[35%] top-[42%] h-9 w-9 rounded-full border-4 border-white/25 bg-white/[0.08]" />
        <span className="absolute right-[6%] top-[58%] h-10 w-10 rounded-full border-4 border-white/20 bg-white/[0.08]" />
        <span className="absolute bottom-[-14%] left-[8%] h-24 w-24 rounded-full bg-white/10" />
      </>
    );
  }

  if (id === "movies") {
    return (
      <>
        <span className="universe-art-spotlights absolute inset-0" />
        <span className="universe-art-film absolute inset-x-0 bottom-4 h-5" />
      </>
    );
  }

  if (id === "games") {
    return (
      <>
        <span className="universe-art-pixels absolute inset-0" />
        <span className="universe-art-scan absolute inset-0" />
        <span className="absolute right-[10%] top-[15%] h-3.5 w-3.5 bg-white/40" />
        <span className="absolute right-[19%] top-[24%] h-2 w-2 bg-white/30" />
        <span className="absolute right-[6%] top-[40%] h-2.5 w-2.5 bg-white/35" />
      </>
    );
  }

  return (
    <>
      <span className="universe-art-portal absolute inset-0" />
      <span className="universe-art-grid absolute inset-0" />
      <span className="absolute right-[58%] top-[22%] h-2 w-2 rounded-full bg-white/55" />
      <span className="absolute right-[92%] top-[68%] h-1.5 w-1.5 rounded-full bg-brand-amber-soft/70" />
      <span className="absolute right-[8%] top-[20%] h-2 w-2 rounded-full bg-brand-cyan-soft/70" />
    </>
  );
}

export function UniverseArtwork({
  universe,
  className = "",
}: {
  universe: Universe;
  className?: string;
}) {
  const Glyph = GLYPHS[universe.glyph];

  return (
    <div
      aria-hidden="true"
      className={`universe-art relative isolate overflow-hidden transition-transform duration-700 ease-out group-hover:scale-[1.035] ${className}`}
      style={
        {
          "--universe-accent-2": universe.accent2,
          backgroundImage: `radial-gradient(circle at 16% 18%, ${universe.accent}d9 0%, transparent 48%), radial-gradient(circle at 88% 84%, ${universe.accent2}b8 0%, transparent 52%), linear-gradient(145deg, #0a1230 0%, #15214e 54%, #09162f 100%)`,
        } as CSSProperties
      }
    >
      <ArtworkDecor id={universe.id} />
      <span className="absolute left-4 top-4 h-1.5 w-12 rounded-full bg-white/65" />
      <span className="absolute bottom-[-0.28em] left-4 font-display text-[5.6rem] font-black uppercase leading-none tracking-[-0.08em] text-white/[0.13]">
        {universe.short}
      </span>
      <span
        className="absolute right-5 top-1/2 flex h-16 w-16 -translate-y-1/2 items-center justify-center rounded-[1.35rem] border border-white/30 bg-white/15 text-white shadow-[0_18px_40px_-18px_rgba(0,0,0,0.75)] backdrop-blur-md"
        style={{ boxShadow: `0 18px 42px -20px ${universe.accent}, inset 0 1px 0 rgba(255,255,255,0.28)` }}
      >
        <Glyph className="h-8 w-8" />
      </span>
    </div>
  );
}
