"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { LogoMark } from "@/components/brand/logo";
import { UNIVERSES, universeDraftHref } from "@/lib/universes";

export function SiteFooter() {
  const pathname = usePathname();
  const onHome = pathname === "/";
  const sectionHref = (href: string) => (onHome ? href : `/${href}`);

  return (
    <footer className="relative border-t border-white/12 bg-linear-to-b from-void-raised/95 via-[#101a3e] to-[#091027]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-brand-cyan/60 to-transparent"
      />
      <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 lg:px-10">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <div className="flex items-center gap-3">
              <LogoMark className="h-10 w-10" />
              <span className="font-display text-lg font-extrabold tracking-[0.2em] text-white uppercase">
                Ultimate Draft
              </span>
            </div>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-ink-muted">
              A fan-made character drafting platform. Original code, original
              interface, no copyrighted artwork. Built for arguments settled
              with numbers.
            </p>
          </div>

          <nav aria-label="Universes">
            <h2 className="font-display text-xs font-bold tracking-[0.3em] text-brand-cyan-soft uppercase">
              Universes
            </h2>
            <ul className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2.5">
              {UNIVERSES.map((universe) => (
                <li key={universe.id}>
                  <Link
                    href={universeDraftHref(universe.id)}
                    className="inline-flex min-h-9 items-center rounded-sm text-sm text-ink-muted transition-colors hover:text-white"
                  >
                    {universe.name}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href={universeDraftHref("multiverse")}
                  className="inline-flex min-h-9 items-center rounded-sm text-sm text-ink-muted transition-colors hover:text-white"
                >
                  Multiverse
                </Link>
              </li>
            </ul>
          </nav>

          <nav aria-label="Project">
            <h2 className="font-display text-xs font-bold tracking-[0.3em] text-brand-cyan-soft uppercase">
              Project
            </h2>
            <ul className="mt-4 space-y-2.5">
              <li>
                <a
                  href={sectionHref("#how-it-works")}
                  className="inline-flex min-h-9 items-center rounded-sm text-sm text-ink-muted transition-colors hover:text-white"
                >
                  How it works
                </a>
              </li>
              <li>
                <a
                  href={sectionHref("#modes")}
                  className="inline-flex min-h-9 items-center rounded-sm text-sm text-ink-muted transition-colors hover:text-white"
                >
                  Game modes
                </a>
              </li>
              <li>
                <a
                  href={sectionHref("#features")}
                  className="inline-flex min-h-9 items-center rounded-sm text-sm text-ink-muted transition-colors hover:text-white"
                >
                  Features
                </a>
              </li>
              <li>
                <a
                  href={sectionHref("#roadmap")}
                  className="inline-flex min-h-9 items-center rounded-sm text-sm text-ink-muted transition-colors hover:text-white"
                >
                  Roadmap
                </a>
              </li>
              <li>
                <Link
                  href="/draft"
                  className="inline-flex min-h-9 items-center rounded-sm text-sm text-ink-muted transition-colors hover:text-white"
                >
                  Draft setup
                </Link>
              </li>
              <li>
                <Link
                  href="/arena"
                  className="inline-flex min-h-9 items-center rounded-sm text-sm text-ink-muted transition-colors hover:text-white"
                >
                  Draft Arena
                </Link>
              </li>
              <li>
                <a
                  href={sectionHref("#top")}
                  className="inline-flex min-h-9 items-center rounded-sm text-sm text-ink-muted transition-colors hover:text-white"
                >
                  Back to top
                </a>
              </li>
            </ul>
          </nav>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-white/12 pt-6 text-xs text-ink-faint sm:flex-row sm:items-center sm:justify-between">
          <p suppressHydrationWarning>
            © {new Date().getFullYear()} Ultimate Draft. Original fan project.
          </p>
          <p>
            Not affiliated with any studio or rights holder. Character names and
            marks belong to their respective owners.
          </p>
        </div>
      </div>
    </footer>
  );
}
