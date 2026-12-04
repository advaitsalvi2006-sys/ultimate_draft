import { ArrowGlyph } from "@/components/ui/glyphs";
import { Eyebrow } from "@/components/ui/primitives";

const STAGES = [
  { stage: "Stage 1", title: "Foundation", status: "Complete", done: true },
  { stage: "Stage 2", title: "Homepage & design system", status: "Complete", done: true },
  { stage: "Stage 3", title: "Character database & draft engine", status: "In build", done: false },
  { stage: "Stage 4", title: "Online multiplayer & accounts", status: "Planned", done: false },
  { stage: "Stage 5", title: "Tournaments, auctions & rankings", status: "Planned", done: false },
];

export function Roadmap() {
  return (
    <section id="roadmap" className="relative py-24 sm:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
          <div>
            <Eyebrow>Where we are</Eyebrow>
            <h2 className="mt-6 font-display text-[clamp(2.4rem,6vw,4rem)] font-extrabold uppercase leading-[0.92]">
              <span className="block text-white">Built in</span>
              <span className="gradient-text block">public</span>
            </h2>
            <p className="mt-6 max-w-md text-base leading-relaxed text-white/55">
              Ultimate Draft is being built in clear stages. Each one unlocks a
              piece of the game so you can see the loop grow instead of waiting
              on a giant reveal.
            </p>

            <a
              href="#universes"
              className="group mt-9 inline-flex min-h-13 items-center gap-2.5 rounded-full border border-white/14 bg-white/[0.045] px-7 text-sm font-bold tracking-[0.1em] text-white uppercase backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5 hover:border-cyan-300/40 hover:bg-white/[0.09]"
            >
              Explore universes
              <ArrowGlyph className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </a>
          </div>

          <ol className="relative space-y-3 border-l border-white/10 pl-6 sm:pl-8">
            {STAGES.map((item) => (
              <li key={item.stage} className="relative">
                <span
                  className={`absolute top-5 -left-[1.85rem] h-2.5 w-2.5 rounded-full sm:-left-[2.35rem] ${
                    item.done
                      ? "bg-cyan-300 shadow-[0_0_14px_rgba(103,232,249,0.9)]"
                      : "bg-white/20"
                  }`}
                />

                <div
                  className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-5 py-4 transition-colors duration-300 ${
                    item.done
                      ? "border-cyan-300/20 bg-cyan-300/[0.045]"
                      : "border-white/8 bg-white/[0.02] hover:border-white/16"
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
                      item.done ? "text-cyan-300" : "text-white/30"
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
