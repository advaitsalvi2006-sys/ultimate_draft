const ROLE_ROWS = [
  { role: "Captain", a: 8420, b: 7910 },
  { role: "Tank", a: 9150, b: 7300 },
  { role: "Support", a: 6880, b: 8240 },
];

export function DraftBoardVisual() {
  return (
    <div className="relative mx-auto w-full max-w-[31rem]">
      <div className="absolute -inset-8 -z-10 rounded-full bg-brand-violet/30 blur-[95px]" />
      <div className="absolute -right-8 -top-6 -z-10 h-56 w-56 rounded-full bg-brand-cyan/30 blur-[90px]" />
      <div className="absolute -bottom-10 -left-8 -z-10 h-48 w-48 rounded-full bg-brand-orange/25 blur-[80px]" />

      <div className="relative rounded-[1.95rem] bg-linear-to-br from-brand-violet/85 via-white/20 to-brand-cyan/85 p-px shadow-[0_38px_90px_-40px_rgba(3,8,31,0.95)]">
        <div className="surface-card relative rounded-[1.88rem] p-4 sm:p-5">
        <div className="flex items-center justify-between border-b border-white/15 pb-4">
          <div className="flex items-center gap-2.5">
            <span className="h-2 w-2 animate-breathe rounded-full bg-brand-gold shadow-[0_0_12px_rgba(255,194,71,0.9)]" />
            <span className="font-display text-[0.68rem] font-bold tracking-[0.3em] text-ink-muted uppercase">
              Draft · Round 3
            </span>
          </div>
          <span className="rounded-full border border-white/14 bg-white/[0.07] px-2.5 py-1 text-[0.6rem] font-bold tracking-[0.14em] text-ink-muted uppercase">
            2 passes left
          </span>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <div className="space-y-2.5">
            <div className="rounded-xl border border-brand-violet-soft/35 bg-brand-violet/15 px-3 py-2">
              <span className="font-display text-[0.68rem] font-bold tracking-[0.2em] text-brand-violet-soft uppercase">
                Your Team
              </span>
            </div>
            {ROLE_ROWS.map((row) => (
              <div
                key={row.role}
                className="group relative overflow-hidden rounded-xl border border-white/12 bg-white/[0.055] px-3 py-2.5 transition-colors hover:border-brand-violet-soft/45 hover:bg-white/[0.085]"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[0.7rem] font-semibold tracking-[0.1em] text-ink-muted uppercase">
                    {row.role}
                  </span>
                  <span className="font-mono text-xs font-bold text-brand-violet-soft">
                    {row.a.toLocaleString()}
                  </span>
                </div>
                <div className="mt-2 h-1 overflow-hidden rounded-full bg-white/12">
                  <div
                    className="h-full rounded-full bg-linear-to-r from-brand-violet via-brand-blue to-brand-cyan"
                    style={{ width: `${(row.a / 9999) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="space-y-2.5">
            <div className="rounded-xl border border-brand-cyan/35 bg-brand-cyan/15 px-3 py-2">
              <span className="font-display text-[0.68rem] font-bold tracking-[0.2em] text-brand-cyan-soft uppercase">
                Ultimate CPU
              </span>
            </div>
            {ROLE_ROWS.map((row) => (
              <div
                key={row.role}
                className="group relative overflow-hidden rounded-xl border border-white/12 bg-white/[0.055] px-3 py-2.5 transition-colors hover:border-brand-cyan/45 hover:bg-white/[0.085]"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[0.7rem] font-semibold tracking-[0.1em] text-ink-muted uppercase">
                    {row.role}
                  </span>
                  <span className="font-mono text-xs font-bold text-brand-cyan-soft">
                    {row.b.toLocaleString()}
                  </span>
                </div>
                <div className="mt-2 h-1 overflow-hidden rounded-full bg-white/12">
                  <div
                    className="h-full rounded-full bg-linear-to-r from-brand-cyan via-brand-teal to-brand-gold"
                    style={{ width: `${(row.b / 9999) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="relative mt-4 overflow-hidden rounded-2xl border border-brand-gold/35 bg-linear-to-br from-brand-amber/20 via-brand-violet/12 to-brand-cyan/18 p-4">
          <div className="pointer-events-none absolute inset-0 animate-shimmer bg-linear-to-r from-transparent via-white/18 to-transparent bg-[length:200%_100%]" />
          <div className="relative flex items-center gap-3.5">
            <div className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-brand-violet via-brand-blue to-brand-cyan shadow-glow-violet">
              <span className="font-display text-lg font-extrabold text-white">?</span>
            </div>
            <div className="min-w-0">
              <p className="font-display text-[0.6rem] font-bold tracking-[0.26em] text-brand-amber-soft uppercase">
                Drawing now
              </p>
              <p className="mt-0.5 truncate text-sm font-semibold text-white">
                Reveal the next fighter
              </p>
            </div>
          </div>
        </div>
      </div>
      </div>

      <div className="surface-card absolute -left-16 top-1/3 z-20 hidden animate-float-slow rounded-2xl px-3.5 py-2.5 xl:block">
        <p className="font-display text-[0.6rem] font-bold tracking-[0.18em] text-ink-muted uppercase">
          Team size
        </p>
        <p className="font-display text-xl font-extrabold text-ink">5</p>
      </div>

      <div className="surface-card absolute -bottom-12 right-4 z-20 hidden animate-float rounded-2xl px-3.5 py-2.5 xl:block">
        <p className="font-display text-[0.6rem] font-bold tracking-[0.18em] text-ink-muted uppercase">
          Battle ready
        </p>
        <p className="font-display text-xl font-extrabold text-brand-cyan-soft">10 / 10</p>
      </div>
    </div>
  );
}
