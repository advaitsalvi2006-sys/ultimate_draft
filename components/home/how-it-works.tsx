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
    accent: "#7c4dff",
    Glyph: CrosshairGlyph,
  },
  {
    number: "02",
    title: "Set up your draft.",
    body: "Pick a franchise if your universe needs one, name your side, choose Local 1v1 or CPU, then set team size, filters, role and passes.",
    accent: "#0891b2",
    Glyph: ClapperGlyph,
  },
  {
    number: "03",
    title: "Build your team.",
    body: "Draw fighters from the pool, reveal their stats and assign each one to a valid team role.",
    accent: "#d97706",
    Glyph: UsersGlyph,
  },
  {
    number: "04",
    title: "Battle and discover the winner.",
    body: "Lock both rosters, calculate every role score and declare the higher team the winner, or a draw when scores are equal.",
    accent: "#db2777",
    Glyph: TrophyGlyph,
  },
];

export function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="relative overflow-hidden border-y border-white/60 bg-linear-to-b from-surface-bright via-[#f5f4ff] to-surface-cream py-16 text-ink-on-bright sm:py-20 lg:py-24"
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          backgroundImage:
            "radial-gradient(rgba(18,23,51,0.1) 1px, transparent 1.3px)",
          backgroundSize: "18px 18px",
        }}
      />
      <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-brand-amber/25 blur-[90px]" />
      <div className="pointer-events-none absolute -left-24 bottom-0 h-80 w-80 rounded-full bg-brand-violet/15 blur-[95px]" />
      <div className="pointer-events-none absolute bottom-0 right-1/4 h-56 w-56 rounded-full bg-brand-cyan/20 blur-[85px]" />

      <div className="relative mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <SectionHeading
          tone="light"
          eyebrow="The loop"
          title={
            <>
              Four steps from
              <br />
              <span className="text-[#5b36d6]">empty board to winner</span>
            </>
          }
          description="The complete competitive loop is live, from setup through the final result screen."
        />

        <ol className="mt-12 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          {STEPS.map((step) => {
            const Glyph = step.Glyph;

            return (
              <li
                key={step.number}
                className="group relative flex flex-col overflow-hidden rounded-[1.75rem] border border-ink-on-bright/10 bg-white/85 p-6 shadow-[0_22px_55px_-34px_rgba(18,23,51,0.45)] backdrop-blur-sm transition-all duration-500 hover:-translate-y-1.5 hover:border-white hover:shadow-[0_28px_65px_-30px_rgba(18,23,51,0.35)]"
              >
                <span
                  className="absolute inset-x-0 top-0 h-1"
                  style={{
                    background: `linear-gradient(90deg, ${step.accent}, transparent)`,
                  }}
                />
                <span
                  className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full opacity-0 blur-[50px] transition-opacity duration-500 group-hover:opacity-30"
                  style={{ background: step.accent }}
                />

                <div className="relative flex items-start justify-between gap-4">
                  <span
                    className="flex h-12 w-12 items-center justify-center rounded-2xl border text-ink-on-bright shadow-[inset_0_1px_0_rgba(255,255,255,0.7)]"
                    style={{
                      background: `${step.accent}1f`,
                      borderColor: `${step.accent}55`,
                    }}
                  >
                    <Glyph className="h-6 w-6" />
                  </span>
                  <span
                    className="font-display text-4xl font-black leading-none tracking-[0.02em] text-ink-on-bright/15 transition-colors duration-500 group-hover:text-ink-on-bright/25"
                  >
                    {step.number}
                  </span>
                </div>

                <h3 className="relative mt-5 font-display text-xl font-extrabold uppercase leading-tight tracking-[0.035em] text-ink-on-bright">
                  {step.title}
                </h3>
                <p className="relative mt-3 text-sm leading-relaxed text-ink-on-bright/70">
                  {step.body}
                </p>

                <span
                  className="relative mt-6 block h-1 w-12 rounded-full transition-all duration-500 group-hover:w-20"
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
