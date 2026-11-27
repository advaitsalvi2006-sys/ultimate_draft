import { SectionHeading } from "@/components/ui/primitives";

const STEPS = [
  {
    number: "01",
    title: "Pick your universe",
    body: "Marvel, DC, Anime, Cartoons, Movies or Games. The whole site re-themes and the pool loads with characters rated for that world.",
    accent: "#8b5cf6",
  },
  {
    number: "02",
    title: "Draw and place",
    body: "Every turn you pull a random fighter, then slot them into a role. Keep them, or spend a pass to reroll the draw.",
    accent: "#22d3ee",
  },
  {
    number: "03",
    title: "Fight role by role",
    body: "Captain against Captain, Tank against Tank. Higher rating wins the round, most rounds wins the battle.",
    accent: "#f5a524",
  },
  {
    number: "04",
    title: "Climb the board",
    body: "Results feed your rating, your history and the season leaderboard. Every argument leaves a receipt.",
    accent: "#f472b6",
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="relative py-24 sm:py-28">
      <div className="pointer-events-none absolute inset-0 -z-10 bg-linear-to-b from-transparent via-violet-950/20 to-transparent" />

      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <SectionHeading
          eyebrow="The loop"
          title={
            <>
              Four steps,
              <br />
              <span className="gradient-text">endless arguments</span>
            </>
          }
          description="The core loop is intentionally small. Everything else in Ultimate Draft is built on top of it."
        />

        <ol className="mt-14 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          {STEPS.map((step) => (
            <li
              key={step.number}
              className="group relative overflow-hidden rounded-3xl border border-white/10 bg-white/[0.03] p-7 transition-all duration-500 hover:-translate-y-1.5 hover:border-white/20 hover:bg-white/[0.055]"
            >
              <span
                className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full opacity-0 blur-[55px] transition-opacity duration-500 group-hover:opacity-100"
                style={{ background: step.accent }}
              />

              <span className="relative font-display text-4xl font-extrabold tracking-[0.04em] text-white/12 transition-colors duration-500 group-hover:text-white/25">
                {step.number}
              </span>

              <span className="relative mt-5 block">
                <span className="font-display text-xl font-extrabold uppercase tracking-[0.04em] text-white">
                  {step.title}
                </span>
                <span className="mt-3 block text-sm leading-relaxed text-white/50">
                  {step.body}
                </span>
              </span>

              <span
                className="relative mt-6 block h-0.5 w-10 rounded-full transition-all duration-500 group-hover:w-20"
                style={{ background: `linear-gradient(90deg, ${step.accent}, transparent)` }}
              />
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
