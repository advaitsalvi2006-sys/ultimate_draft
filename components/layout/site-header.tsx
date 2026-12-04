"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import { Logo } from "@/components/brand/logo";
import { CloseGlyph, MenuGlyph } from "@/components/ui/glyphs";
import { NAV_LINKS } from "@/lib/modes";

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();
  const onHome = pathname === "/";

  const sectionHref = (href: string) => (onHome ? href : `/${href}`);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
        scrolled
          ? "border-b border-white/8 bg-void/80 backdrop-blur-xl"
          : "border-b border-transparent"
      }`}
    >
      <nav
        aria-label="Primary"
        className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-5 py-4 sm:px-8 lg:px-10"
      >
        <a
          href={onHome ? "#top" : "/"}
          className="shrink-0 transition-opacity duration-200 hover:opacity-80"
          aria-label="Ultimate Draft home"
        >
          <Logo />
        </a>

        <ul className="hidden items-center gap-1 lg:flex">
          {NAV_LINKS.map((link) => (
            <li key={link.href}>
              <a
                href={sectionHref(link.href)}
                className="group relative rounded-full px-4 py-2 text-sm font-medium text-white/65 transition-colors duration-200 hover:text-white"
              >
                {link.label}
                <span className="absolute inset-x-4 -bottom-0.5 h-px origin-left scale-x-0 bg-linear-to-r from-violet-400 to-cyan-300 transition-transform duration-300 group-hover:scale-x-100" />
              </a>
            </li>
          ))}
          <li>
            <Link
              href="/draft"
              className={`group relative rounded-full px-4 py-2 text-sm font-medium transition-colors duration-200 ${
                pathname === "/draft"
                  ? "text-white"
                  : "text-white/65 hover:text-white"
              }`}
            >
              Draft Setup
              <span
                className={`absolute inset-x-4 -bottom-0.5 h-px origin-left bg-linear-to-r from-violet-400 to-cyan-300 transition-transform duration-300 ${
                  pathname === "/draft"
                    ? "scale-x-100"
                    : "scale-x-0 group-hover:scale-x-100"
                }`}
              />
            </Link>
          </li>
          <li>
            <Link
              href="/arena"
              className={`group relative rounded-full px-4 py-2 text-sm font-medium transition-colors duration-200 ${
                pathname === "/arena"
                  ? "text-white"
                  : "text-white/65 hover:text-white"
              }`}
            >
              Draft Arena
              <span
                className={`absolute inset-x-4 -bottom-0.5 h-px origin-left bg-linear-to-r from-violet-400 to-cyan-300 transition-transform duration-300 ${
                  pathname === "/arena"
                    ? "scale-x-100"
                    : "scale-x-0 group-hover:scale-x-100"
                }`}
              />
            </Link>
          </li>
        </ul>

        <div className="hidden items-center gap-3 lg:flex">
          <a
            href={sectionHref("#signin")}
            className="rounded-full border border-white/12 px-5 py-2.5 text-sm font-semibold text-white/75 transition-all duration-300 hover:border-white/25 hover:bg-white/[0.06] hover:text-white"
          >
            Sign In
          </a>
          <Link
            href="/draft"
            className="group relative inline-flex min-h-11 items-center gap-2 overflow-hidden rounded-full bg-linear-to-r from-violet-500 via-indigo-500 to-cyan-400 px-6 text-sm font-bold tracking-[0.08em] text-white uppercase shadow-[0_12px_34px_-14px_rgba(139,92,246,0.9)] transition-all duration-300 hover:-translate-y-0.5"
          >
            <span className="pointer-events-none absolute inset-0 -translate-x-full bg-linear-to-r from-transparent via-white/28 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
            <span className="relative z-10">Play Now</span>
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? "Close menu" : "Open menu"}
          className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-white/12 bg-white/[0.05] text-white transition-colors hover:bg-white/[0.1] lg:hidden"
        >
          {open ? (
            <CloseGlyph className="h-5 w-5" />
          ) : (
            <MenuGlyph className="h-5 w-5" />
          )}
        </button>
      </nav>

      <div
        id="mobile-nav"
        className={`overflow-hidden border-t border-white/8 bg-void/95 backdrop-blur-xl transition-[max-height,opacity] duration-400 lg:hidden ${
          open ? "max-h-[32rem] opacity-100" : "max-h-0 opacity-0"
        }`}
      >
        <ul className="flex flex-col gap-1 px-5 py-5 sm:px-8">
          {NAV_LINKS.map((link) => (
            <li key={link.href}>
              <a
                href={sectionHref(link.href)}
                onClick={() => setOpen(false)}
                className="block rounded-xl px-4 py-3 font-display text-lg font-bold tracking-[0.12em] text-white/75 uppercase transition-colors hover:bg-white/[0.05] hover:text-white"
              >
                {link.label}
              </a>
            </li>
          ))}
          <li>
            <Link
              href="/draft"
              onClick={() => setOpen(false)}
              className="block rounded-xl px-4 py-3 font-display text-lg font-bold tracking-[0.12em] text-white/75 uppercase transition-colors hover:bg-white/[0.05] hover:text-white"
            >
              Draft Setup
            </Link>
          </li>
          <li>
            <Link
              href="/arena"
              onClick={() => setOpen(false)}
              className="block rounded-xl px-4 py-3 font-display text-lg font-bold tracking-[0.12em] text-white/75 uppercase transition-colors hover:bg-white/[0.05] hover:text-white"
            >
              Draft Arena
            </Link>
          </li>
          <li className="mt-3 flex flex-col gap-2 border-t border-white/8 pt-4">
            <a
              href={sectionHref("#signin")}
              onClick={() => setOpen(false)}
              className="rounded-xl border border-white/12 px-4 py-3 text-center text-sm font-semibold text-white/75 transition-colors hover:bg-white/[0.06] hover:text-white"
            >
              Sign In
            </a>
            <Link
              href="/draft"
              onClick={() => setOpen(false)}
              className="rounded-xl bg-linear-to-r from-violet-500 via-indigo-500 to-cyan-400 px-4 py-3 text-center text-sm font-bold tracking-[0.1em] text-white uppercase"
            >
              Play Now
            </Link>
          </li>
        </ul>
      </div>
    </header>
  );
}
