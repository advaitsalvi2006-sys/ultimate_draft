const ROLE_ROWS = [
  { role: "Captain", a: 8420, b: 7910 },
  { role: "Tank", a: 9150, b: 7300 },
  { role: "Support", a: 6880, b: 8240 },
];

export function DraftBoardVisual() {
  return (
    <div className="relative mx-auto w-full max-w-[30rem]">
      <div className="absolute -inset-10 -z-10 rounded-full bg-violet-600/20 blur-[90px]" />
      <div className="absolute -right-6 top-10 -z-10 h-64 w-64 rounded-full bg-cyan-500/15 blur-[80px]" />

      <div className="relative rounded-[1.75rem] border border-white/10 bg-linear-to-b from-white/[0.07] to-white/[0.02] p-4 shadow-[0_40px_120px_-40px_rgba(0,0,0,0.9)] backdrop-blur-2xl sm:p-5">
        <div className="flex items-center justify-between border-b border-white/8 pb-4">
          <div className="flex items-center gap-2.5">
            <span className="h-2 w-2 animate-breathe rounded-full bg-amber-300 shadow-[0_0_12px_rgba(251,191,36,0.9)]" />
            <span className="font-display text-[0.68rem] font-bold tracking-[0.3em] text-white/55 uppercase">
              Draft · Round 3
            </span>
          </div>
          <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[0.6rem] font-bold tracking-[0.14em] text-white/45 uppercase">
            2 passes left
          </span>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <div className="space-y-2.5">
            <div className="rounded-xl border border-violet-400/25 bg-violet-500/[0.07] px-3 py-2">
              <span className="font-display text-[0.68rem] font-bold tracking-[0.2em] text-violet-200 uppercase">
                Your Team
              </span>
            </div>
            {ROLE_ROWS.map((row) => (
              <div
                key={row.role}
                className="group relative overflow-hidden rounded-xl border border-white/8 bg-white/[0.035] px-3 py-2.5 transition-colors hover:border-violet-400/30"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[0.7rem] font-semibold tracking-[0.1em] text-white/45 uppercase">
                    {row.role}
                  </span>
                  <span className="font-mono text-xs font-bold text-violet-200">
                    {row.a.toLocaleString()}
                  </span>
                </div>
                <div className="mt-2 h-1 overflow-hidden rounded-full bg-white/8">
                  <div
                    className="h-full rounded-full bg-linear-to-r from-violet-500 to-cyan-400"
                    style={{ width: `${(row.a / 9999) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="space-y-2.5">
            <div className="rounded-xl border border-cyan-400/25 bg-cyan-500/[0.07] px-3 py-2">
              <span className="font-display text-[0.68rem] font-bold tracking-[0.2em] text-cyan-200 uppercase">
                Ultimate CPU
              </span>
            </div>
            {ROLE_ROWS.map((row) => (
              <div
                key={row.role}
                className="group relative overflow-hidden rounded-xl border border-white/8 bg-white/[0.035] px-3 py-2.5 transition-colors hover:border-cyan-400/30"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[0.7rem] font-semibold tracking-[0.1em] text-white/45 uppercase">
                    {row.role}
                  </span>
                  <span className="font-mono text-xs font-bold text-cyan-200">
                    {row.b.toLocaleString()}
                  </span>
                </div>
                <div className="mt-2 h-1 overflow-hidden rounded-full bg-white/8">
                  <div
                    className="h-full rounded-full bg-linear-to-r from-cyan-400 to-amber-300"
                    style={{ width: `${(row.b / 9999) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="relative mt-4 overflow-hidden rounded-2xl border border-amber-300/25 bg-linear-to-br from-amber-400/[0.12] via-violet-500/[0.1] to-cyan-400/[0.12] p-4">
          <div className="pointer-events-none absolute inset-0 animate-shimmer bg-linear-to-r from-transparent via-white/12 to-transparent bg-[length:200%_100%]" />
          <div className="relative flex items-center gap-3.5">
            <div className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-violet-500 to-cyan-400 shadow-[0_0_26px_rgba(139,92,246,0.55)]">
              <span className="font-display text-lg font-extrabold text-white">?</span>
            </div>
            <div className="min-w-0">
              <p className="font-display text-[0.6rem] font-bold tracking-[0.26em] text-amber-200/90 uppercase">
                Drawing now
              </p>
              <p className="mt-0.5 truncate text-sm font-semibold text-white/85">
                Reveal the next fighter
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="absolute -left-4 top-1/3 hidden animate-float-slow rounded-2xl border border-white/10 bg-void-raised/90 px-3.5 py-2.5 backdrop-blur-xl sm:block">
        <p className="font-display text-[0.58rem] font-bold tracking-[0.2em] text-white/40 uppercase">
          Team size
        </p>
        <p className="font-display text-xl font-extrabold text-white">5</p>
      </div>

      <div className="absolute -right-3 bottom-16 hidden animate-float rounded-2xl border border-white/10 bg-void-raised/90 px-3.5 py-2.5 backdrop-blur-xl sm:block">
        <p className="font-display text-[0.58rem] font-bold tracking-[0.2em] text-white/40 uppercase">
          Battle ready
        </p>
        <p className="font-display text-xl font-extrabold text-cyan-200">10 / 10</p>
      </div>
    </div>
  );
}
