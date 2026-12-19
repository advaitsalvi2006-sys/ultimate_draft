import type { Metadata } from "next";
import Link from "next/link";

import { ArrowGlyph } from "@/components/ui/glyphs";
import { Eyebrow } from "@/components/ui/primitives";

export const metadata: Metadata = {
  title: "Page not found — Ultimate Draft",
  description: "The requested page is not part of the current draft board.",
};

export default function NotFound() {
  return (
    <section className="relative overflow-hidden px-5 pb-24 pt-32 sm:px-8 sm:pt-36 lg:px-10">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-20"
        style={{
          backgroundImage:
            "radial-gradient(ellipse 55% 50% at 50% 18%, rgba(124,77,255,0.28), transparent 64%), radial-gradient(ellipse 45% 40% at 80% 70%, rgba(27,216,232,0.18), transparent 65%)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 starfield opacity-60"
      />

      <div className="mx-auto max-w-3xl text-center">
        <Eyebrow>Signal lost</Eyebrow>

        <p className="gradient-text mt-8 font-display text-[clamp(5rem,20vw,10rem)] font-extrabold leading-none tracking-[-0.04em]">
          404
        </p>

        <h1 className="mt-2 font-display text-3xl font-extrabold uppercase leading-[0.95] tracking-[0.02em] text-ink sm:text-5xl">
          This timeline has no roster
        </h1>

        <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-ink-muted sm:text-lg">
          The page you requested is not in the draft pool. Head back to the
          homepage or open a fresh board and start building.
        </p>

        <div className="mt-9 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
          <Link
            href="/"
            className="button-primary group inline-flex min-h-12 items-center justify-center gap-2.5 rounded-full px-7 text-sm font-bold uppercase tracking-[0.08em] transition-all duration-300 hover:-translate-y-0.5 hover:brightness-110"
          >
            Return home
            <ArrowGlyph className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
          <Link
            href="/draft"
            className="button-secondary inline-flex min-h-12 items-center justify-center gap-2.5 rounded-full px-7 text-sm font-bold uppercase tracking-[0.08em] transition-all duration-300 hover:-translate-y-0.5 hover:brightness-[1.03]"
          >
            Start a draft
          </Link>
        </div>
      </div>
    </section>
  );
}
