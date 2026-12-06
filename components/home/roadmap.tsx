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
    <section id="roadmap" className="relative py-24 sm:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
          <div>
            <Eyebrow>Where we are</Eyebrow>
            <h2 className="mt-6 font-display text-[clamp(2.4rem,6vw,4rem)] font-extrabold uppercase leading-[0.92]">
              <span className="block text-white">The core loop</span>
              <span className="gradient-text block">is live</span>
            </h2>
            <p className="mt-6 max-w-md text-base leading-relaxed text-white/55">
              Setup, drafting, role building, battle calculation, results and CPU
              opponents are now working together. Multiplayer competition remains
              the next major milestone.
            </p>

            <Link
              href="/draft"
              className="group mt-9 inline-flex min-h-13 items-center gap-2.5 rounded-full border border-white/14 bg-white/[0.045] px-7 text-sm font-bold tracking-[0.1em] text-white uppercase backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5 hover:border-cyan-300/40 hover:bg-white/[0.09]"
            >
              Start a draft
              <ArrowGlyph className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
          </div>

          <ol className="relative space-y-3 border-l border-white/10 pl-6 sm:pl-8">
            {STAGES.map((item) => (
              <li key={item.stage} className="relative">
                <span
                  className={`absolute top-5 -left-[1.85rem] h-2.5 w-2.5 rounded-full sm:-left-[2.35rem] ${
                    item.done
                      ? "bg-cyan-300 shadow-[0_0_14px_rgba(103,232,249,0.9)]"
                      : "bg-amber-300/60"
                  }`}
                />

                <div
                  className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-5 py-4 transition-colors duration-300 ${
                    item.done
                      ? "border-cyan-300/20 bg-cyan-300/[0.045]"
                      : "border-amber-300/15 bg-amber-300/[0.025]"
                  }`}
                >
                  <div className="flex items-baseline gap-4">
                    <span className="font-display text-[0.68rem] font-bold tracking-[0.24em] text-white/35 uppercase">
                      {item.stage}
                    </span>
                    <span className="text-sm font-semibold text-white/85 sm:text-base">
                      {item.title}
                    </span>
                  </div>
                  <span
                    className={`font-display text-[0.62rem] font-bold tracking-[0.2em] uppercase ${
                      item.done ? "text-cyan-300" : "text-amber-200/70"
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
    </section>
  );
}
