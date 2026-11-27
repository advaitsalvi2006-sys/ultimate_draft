import { GAME_MODES } from "@/lib/modes";
import { SectionHeading, StatusPill } from "@/components/ui/primitives";

export function ModesGrid() {
  return (
    <section id="modes" className="relative py-24 sm:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <SectionHeading
          eyebrow="What we are building"
          title={
            <>
              Twelve ways to
              <br />
              <span className="gradient-text">settle it</span>
            </>
          }
          description="The full feature set for Ultimate Draft. Drafting is in active build, everything else is queued behind it."
        />

        <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {GAME_MODES.map((mode) => (
            <article
              key={mode.id}
              className="group relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] p-6 transition-all duration-400 hover:-translate-y-1 hover:border-white/20 hover:bg-white/[0.055]"
            >
              <span
                className="pointer-events-none absolute inset-x-0 top-0 h-px opacity-0 transition-opacity duration-400 group-hover:opacity-100"
                style={{
                  background: `linear-gradient(90deg, transparent, ${mode.accent}, transparent)`,
                }}
              />

              <div className="flex items-start justify-between gap-4">
                <h3 className="font-display text-lg font-extrabold uppercase tracking-[0.03em] text-white">
                  {mode.name}
                </h3>
                <StatusPill status={mode.status} />
              </div>

              <p className="mt-3 text-sm leading-relaxed text-white/45">
                {mode.description}
              </p>

              <span
                className="mt-5 block h-0.5 w-8 rounded-full transition-all duration-400 group-hover:w-16"
                style={{
                  background: `linear-gradient(90deg, ${mode.accent}, transparent)`,
                }}
              />
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
