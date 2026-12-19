import Link from "next/link";

import { DraftBoardVisual } from "@/components/home/draft-board-visual";
import { ArrowGlyph } from "@/components/ui/glyphs";
import { Eyebrow } from "@/components/ui/primitives";
import { getCatalogStats } from "@/lib/catalog/stats";
import { CPU_DIFFICULTIES } from "@/lib/draft-config";
import { SELECTABLE_UNIVERSES } from "@/lib/universes";

export function Hero() {
  const catalogStats = getCatalogStats();

  return (
    <section
      id="top"
      className="relative overflow-hidden pt-28 pb-14 sm:pt-32 sm:pb-16 lg:pb-20"
    >
      <div
        className="pointer-events-none absolute inset-0 -z-30"
        style={{
          backgroundImage:
            "radial-gradient(ellipse 72% 68% at 78% 38%, rgba(61,125,255,0.32), transparent 62%), radial-gradient(ellipse 55% 62% at 10% 20%, rgba(124,77,255,0.32), transparent 64%), linear-gradient(180deg, rgba(24,28,94,0.68) 0%, rgba(11,19,48,0.28) 58%, transparent 100%)",
        }}
      />
      <div className="pointer-events-none absolute inset-0 -z-20 grid-lines [mask-image:radial-gradient(ellipse_at_top,black_10%,transparent_72%)]" />
      <div className="pointer-events-none absolute inset-0 -z-10 starfield opacity-80" />
      <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-px bg-linear-to-r from-transparent via-brand-cyan/45 to-transparent" />

      <div className="pointer-events-none absolute -left-40 top-0 -z-10 h-[34rem] w-[34rem] animate-aurora rounded-full bg-brand-violet/40 blur-[130px]" />
      <div className="pointer-events-none absolute -right-24 top-16 -z-10 h-[32rem] w-[32rem] animate-aurora rounded-full bg-brand-cyan/30 blur-[125px] [animation-delay:-7s]" />
      <div className="pointer-events-none absolute bottom-0 left-1/3 -z-10 h-64 w-80 rounded-full bg-brand-orange/25 blur-[120px]" />
      <div className="pointer-events-none absolute right-[10%] top-28 -z-10 h-[28rem] w-56 rotate-[24deg] bg-linear-to-b from-white/10 via-brand-cyan/10 to-transparent blur-3xl" />

      <div className="mx-auto grid min-w-0 max-w-7xl items-center gap-10 px-5 sm:px-8 lg:grid-cols-[1.03fr_0.97fr] lg:gap-8 lg:px-10">
        <div className="min-w-0 animate-reveal text-center lg:text-left">
          <Eyebrow className="mx-auto lg:mx-0">Competitive Draft</Eyebrow>

          <h1 className="mt-6 font-display text-[clamp(3rem,9vw,6.4rem)] font-extrabold uppercase leading-[0.86] tracking-[0.005em]">
            <span className="block text-ink">Build Your Team.</span>
            <span className="gradient-text block drop-shadow-[0_16px_50px_rgba(124,77,255,0.3)]">
              Prove Your Power.
            </span>
          </h1>

          <p className="mx-auto mt-6 max-w-xl text-balance-tight text-lg leading-relaxed text-ink-muted sm:text-xl lg:mx-0">
            Draft legendary fighters, assign every role with intent and battle
            your roster against a friend or a sharp CPU opponent.
          </p>

          <div className="mt-9 flex flex-col items-stretch gap-4 sm:flex-row sm:items-center sm:justify-center lg:justify-start">
            <Link
              href="/draft"
              className="button-primary group relative inline-flex min-h-16 items-center justify-center gap-3 overflow-hidden rounded-full px-10 text-[0.92rem] font-bold tracking-[0.1em] uppercase shadow-[0_26px_60px_-20px_rgba(124,77,255,0.95),0_16px_40px_-22px_rgba(27,216,232,0.75)] transition-all duration-300 hover:-translate-y-1 hover:brightness-110"
            >
              <span className="pointer-events-none absolute inset-0 -translate-x-full bg-linear-to-r from-transparent via-white/40 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
              <span className="relative z-10">Start Drafting</span>
              <span className="relative z-10 flex h-8 w-8 items-center justify-center rounded-full bg-white/18 transition-transform duration-300 group-hover:translate-x-1">
                <ArrowGlyph className="h-4 w-4" />
              </span>
            </Link>

            <a
              href="#how-it-works"
              className="button-secondary inline-flex min-h-16 items-center justify-center gap-2.5 rounded-full px-9 text-sm font-bold tracking-[0.1em] uppercase transition-all duration-300 hover:-translate-y-1 hover:brightness-[1.03]"
            >
              How It Works
            </a>
          </div>

          <dl className="mx-auto mt-11 grid max-w-xl grid-cols-3 gap-4 border-t border-white/15 pt-7 lg:mx-0">
            {[
              {
                value: SELECTABLE_UNIVERSES.length,
                label: "Draft pools",
                color: "bg-brand-violet",
              },
              {
                value: catalogStats.canonicalCount,
                label: "Canonical fighters",
                color: "bg-brand-cyan",
              },
              {
                value: CPU_DIFFICULTIES.length,
                label: "CPU levels",
                color: "bg-brand-amber",
              },
            ].map((stat) => (
              <div key={stat.label} className="relative pl-3 text-left sm:pl-4">
                <span
                  className={`absolute left-0 top-1.5 h-7 w-0.5 rounded-full ${stat.color}`}
                />
                <dt className="font-display text-2xl font-extrabold tracking-wide text-white sm:text-3xl">
                  {stat.value}
                </dt>
                <dd className="mt-1 text-[0.68rem] font-semibold tracking-[0.16em] text-ink-muted/80 uppercase">
                  {stat.label}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="min-w-0 animate-reveal [animation-delay:140ms]">
          <DraftBoardVisual />
        </div>
      </div>
    </section>
  );
}
