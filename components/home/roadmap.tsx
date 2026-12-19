import Link from "next/link";

import { ArrowGlyph } from "@/components/ui/glyphs";
import { Eyebrow } from "@/components/ui/primitives";

const STAGES = [
  {
    stage: "Task 1",
    title: "Homepage and visual identity",
    status: "Complete",
    done: true,
  },
  {
    stage: "Task 2",
    title: "Universe selection and draft setup",
    status: "Complete",
    done: true,
  },
  {
    stage: "Task 3",
    title: "Character database and draft engine",
    status: "Complete",
    done: true,
  },
  {
    stage: "Task 4",
    title: "Battle scoring, results and persistence",
    status: "Complete",
    done: true,
  },
  {
    stage: "Task 5",
    title: "CPU mode and homepage redesign",
    status: "Complete",
    done: true,
  },
  {
    stage: "Future",
    title: "Online multiplayer, tournaments and auctions",
    status: "Coming soon",
    done: false,
  },
];

export function Roadmap() {
  return (
    <section id="roadmap" className="relative overflow-hidden py-12 sm:py-16 lg:py-20">
      <div className="pointer-events-none absolute inset-x-0 top-1/2 -z-10 h-72 -translate-y-1/2 bg-brand-violet/12 blur-[120px]" />

      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="surface-bright relative overflow-hidden rounded-[2.25rem] px-6 py-10 sm:px-10 sm:py-12 lg:px-14 lg:py-14">
          <div
            className="pointer-events-none absolute inset-0 opacity-35"
            style={{
              backgroundImage:
                "radial-gradient(rgba(18,23,51,0.12) 1px, transparent 1.3px)",
              backgroundSize: "18px 18px",
            }}
          />
          <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-brand-violet/15 blur-[80px]" />
          <div className="pointer-events-none absolute -bottom-24 left-1/4 h-64 w-64 rounded-full bg-brand-cyan/20 blur-[85px]" />
          <div className="pointer-events-none absolute -top-16 right-1/4 h-48 w-48 rounded-full bg-brand-amber/25 blur-[70px]" />
          <div className="pointer-events-none absolute right-8 top-8 h-36 w-36 rounded-full border border-ink-on-bright/10" />
          <div className="pointer-events-none absolute right-16 top-16 h-20 w-20 rounded-full border border-ink-on-bright/10" />

          <div className="relative grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-14">
            <div>
              <Eyebrow tone="light">Where we are</Eyebrow>
              <h2 className="mt-6 font-display text-[clamp(2.4rem,6vw,4rem)] font-extrabold uppercase leading-[0.92] text-ink-on-bright">
                <span className="block">The core loop</span>
                <span className="block text-[#5b36d6]">is live</span>
              </h2>
              <p className="mt-6 max-w-md text-base leading-relaxed text-ink-on-bright/70">
                Setup, drafting, role building, battle calculation, results and CPU
                opponents are now working together. Multiplayer competition remains
                the next major milestone.
              </p>

              <Link
                href="/draft"
                className="button-primary group mt-8 inline-flex min-h-14 items-center gap-2.5 rounded-full px-8 text-sm font-bold tracking-[0.1em] uppercase transition-all duration-300 hover:-translate-y-0.5 hover:brightness-110"
              >
                Start a draft
                <ArrowGlyph className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
            </div>

            <ol className="relative space-y-3 border-l border-ink-on-bright/15 pl-6 sm:pl-8">
              {STAGES.map((item) => (
                <li key={item.stage} className="relative">
                  <span
                    className={`absolute top-5 -left-[1.85rem] h-2.5 w-2.5 rounded-full sm:-left-[2.35rem] ${
                      item.done
                        ? "bg-[#0891b2] shadow-[0_0_0_4px_rgba(8,145,178,0.14)]"
                        : "bg-[#d97706] shadow-[0_0_0_4px_rgba(217,119,6,0.14)]"
                    }`}
                  />

                  <div
                    className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-5 py-4 shadow-[0_16px_36px_-30px_rgba(18,23,51,0.45)] transition-transform duration-300 hover:-translate-y-0.5 ${
                      item.done
                        ? "border-ink-on-bright/10 bg-white/80"
                        : "border-amber-500/25 bg-amber-50/80"
                    }`}
                  >
                    <div className="flex items-baseline gap-4">
                      <span className="shrink-0 font-display text-[0.68rem] font-bold tracking-[0.24em] whitespace-nowrap text-ink-on-bright/50 uppercase">
                        {item.stage}
                      </span>
                      <span className="text-sm font-semibold text-ink-on-bright sm:text-base">
                        {item.title}
                      </span>
                    </div>
                    <span
                      className={`shrink-0 font-display text-[0.62rem] font-bold tracking-[0.2em] whitespace-nowrap uppercase ${
                        item.done ? "text-teal-700" : "text-amber-700"
                      }`}
                    >
                      {item.status}
                    </span>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
