const universes = [
  { name: "Marvel", icon: "🦸", description: "Heroes & villains" },
  { name: "DC", icon: "🦇", description: "Legends & icons" },
  { name: "Anime", icon: "⚔️", description: "Warriors & legends" },
  { name: "Cartoons", icon: "🎨", description: "Classic & modern" },
  { name: "Movies", icon: "🎬", description: "Characters from film" },
  { name: "Games", icon: "🎮", description: "Gaming legends" },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-[#07070b] text-white">
      {/* Navigation */}
      <nav className="flex items-center justify-between border-b border-white/10 px-6 py-5 md:px-12">
        <div className="text-2xl font-black tracking-wider">
          ULTIMATE<span className="text-purple-500">DRAFT</span>
        </div>

        <div className="hidden gap-8 text-sm text-gray-400 md:flex">
          <a href="#universes" className="transition hover:text-white">
            Universes
          </a>
          <a href="#" className="transition hover:text-white">
            Leaderboard
          </a>
          <a href="#" className="transition hover:text-white">
            About
          </a>
        </div>

        <button className="rounded-full border border-white/15 px-5 py-2 text-sm transition hover:bg-white/10">
          Sign In
        </button>
      </nav>

      {/* Hero */}
      <section className="relative flex min-h-[650px] items-center justify-center overflow-hidden px-6 text-center">
        {/* Background glow */}
        <div className="absolute left-1/2 top-1/2 -z-0 h-[500px] w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-purple-700/20 blur-[120px]" />

        <div className="relative z-10 max-w-4xl">
          <p className="mb-5 text-sm font-bold uppercase tracking-[0.4em] text-purple-400">
            The ultimate character battle
          </p>

          <h1 className="text-6xl font-black tracking-tight md:text-8xl">
            BUILD YOUR
            <br />
            <span className="bg-gradient-to-r from-purple-400 via-pink-500 to-red-500 bg-clip-text text-transparent">
              DREAM TEAM
            </span>
          </h1>

          <p className="mx-auto mt-7 max-w-2xl text-lg leading-8 text-gray-400">
            Draft legendary characters from anime, superheroes, movies,
            cartoons and games. Build your team. Battle your opponents.
            Become the ultimate champion.
          </p>

          <div className="mt-10 flex flex-col justify-center gap-4 sm:flex-row">
            <button className="rounded-full bg-purple-600 px-8 py-4 font-bold transition hover:scale-105 hover:bg-purple-500">
              PLAY ONLINE
            </button>

            <button className="rounded-full border border-white/20 px-8 py-4 font-bold transition hover:bg-white/10">
              PLAY VS AI
            </button>
          </div>
        </div>
      </section>

      {/* Universes */}
      <section id="universes" className="px-6 py-24 md:px-12">
        <div className="mx-auto max-w-6xl">
          <div className="mb-12">
            <p className="text-sm font-bold uppercase tracking-[0.3em] text-purple-400">
              Choose your world
            </p>

            <h2 className="mt-3 text-4xl font-black md:text-5xl">
              EXPLORE UNIVERSES
            </h2>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {universes.map((universe) => (
              <button
                key={universe.name}
                className="group rounded-2xl border border-white/10 bg-white/[0.03] p-7 text-left transition duration-300 hover:-translate-y-1 hover:border-purple-500/50 hover:bg-white/[0.06]"
              >
                <div className="mb-8 text-5xl transition duration-300 group-hover:scale-110">
                  {universe.icon}
                </div>

                <h3 className="text-2xl font-bold">{universe.name}</h3>

                <p className="mt-2 text-sm text-gray-500">
                  {universe.description}
                </p>

                <div className="mt-6 text-sm font-semibold text-purple-400">
                  EXPLORE →
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Multiverse */}
      <section className="px-6 pb-24 md:px-12">
        <div className="mx-auto max-w-6xl overflow-hidden rounded-3xl border border-purple-500/20 bg-gradient-to-br from-purple-900/30 to-pink-900/10 p-10 md:p-16">
          <p className="text-sm font-bold uppercase tracking-[0.3em] text-purple-400">
            No limits
          </p>

          <h2 className="mt-4 text-4xl font-black md:text-6xl">
            THE MULTIVERSE
          </h2>

          <p className="mt-5 max-w-xl leading-7 text-gray-400">
            Why choose one universe? Draft characters from anywhere and
            create the most ridiculous team imaginable.
          </p>

          <button className="mt-8 rounded-full bg-white px-7 py-3 font-bold text-black transition hover:scale-105">
            ENTER MULTIVERSE
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 px-6 py-8 text-center text-sm text-gray-600">
        © 2026 Ultimate Draft. Built for the love of characters.
      </footer>
    </main>
  );
}