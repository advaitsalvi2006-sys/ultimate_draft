import {
  ClapperGlyph,
  CrosshairGlyph,
  TrophyGlyph,
  UsersGlyph,
} from "@/components/ui/glyphs";
import { SectionHeading } from "@/components/ui/primitives";

const STEPS = [
  {
    number: "01",
    title: "Choose your universe.",
    body: "Pick Marvel, DC, Anime, Cartoons, Movies, Video Games or open the full Multiverse pool.",
    accent: "#8b5cf6",
    Glyph: CrosshairGlyph,
  },
  {
    number: "02",
    title: "Set up your draft.",
    body: "Pick a franchise if your universe needs one, name your side, choose Local 1v1 or CPU, then set team size, filters, role and passes.",
    accent: "#22d3ee",
    Glyph: ClapperGlyph,
  },
  {
    number: "03",
    title: "Build your team.",
    body: "Draw fighters from the pool, reveal their stats and assign each one to a valid team role.",
    accent: "#f5a524",
    Glyph: UsersGlyph,
  },
  {
    number: "04",
    title: "Battle and discover the winner.",
    body: "Lock both rosters, calculate every role score and declare the higher team the winner, or a draw when scores are equal.",
    accent: "#f472b6",
    Glyph: TrophyGlyph,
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
              Four steps from
              <br />
              <span className="gradient-text">empty board to winner</span>
            </>
          }
          description="The complete competitive loop is live, from setup through the final result screen."
        />

        <ol className="mt-14 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          {STEPS.map((step) => {
            const Glyph = step.Glyph;

            return (
              <li
                key={step.number}
                className="group relative overflow-hidden rounded-3xl border border-white/10 bg-white/[0.03] p-7 transition-all duration-500 hover:-translate-y-1.5 hover:border-white/20 hover:bg-white/[0.055]"
              >
                <span
                  className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full opacity-0 blur-[55px] transition-opacity duration-500 group-hover:opacity-100"
                  style={{ background: step.accent }}
                />

                <div className="relative flex items-start justify-between gap-4">
                  <span
                    className="flex h-12 w-12 items-center justify-center rounded-2xl border"
                    style={{
                      background: `${step.accent}20`,
                      borderColor: `${step.accent}44`,
                      color: step.accent,
                    }}
                  >
                    <Glyph className="h-6 w-6" />
                  </span>
                  <span className="font-display text-3xl font-extrabold tracking-[0.04em] text-white/12 transition-colors duration-500 group-hover:text-white/25">
                    {step.number}
                  </span>
                </div>

                <span className="relative mt-6 block">
                  <span className="font-display text-xl font-extrabold uppercase tracking-[0.04em] text-white">
                    {step.title}
                  </span>
                  <span className="mt-3 block text-sm leading-relaxed text-white/50">
                    {step.body}
                  </span>
                </span>

                <span
                  className="relative mt-6 block h-0.5 w-10 rounded-full transition-all duration-500 group-hover:w-20"
                  style={{
                    background: `linear-gradient(90deg, ${step.accent}, transparent)`,
                  }}
                />
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
