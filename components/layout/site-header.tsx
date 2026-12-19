"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { type KeyboardEvent, useCallback, useEffect, useRef, useState } from "react";

import { Logo } from "@/components/brand/logo";
import { CloseGlyph, MenuGlyph } from "@/components/ui/glyphs";
import { NAV_LINKS } from "@/lib/modes";

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const firstMenuLinkRef = useRef<HTMLAnchorElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const onHome = pathname === "/";

  const sectionHref = (href: string) => (onHome ? href : `/${href}`);

  const closeMenu = useCallback(() => {
    setOpen(false);
    window.requestAnimationFrame(() => menuButtonRef.current?.focus());
  }, []);

  const handleMenuKeyDown = useCallback((event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "Tab") {
      return;
    }

    const menu = menuRef.current;
    if (!menu) {
      return;
    }

    const focusableElements = Array.from(
      menu.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
      ),
    );
    const firstElement = focusableElements[0];
    const lastElement = focusableElements[focusableElements.length - 1];

    if (!firstElement || !lastElement) {
      return;
    }

    if (event.shiftKey && document.activeElement === firstElement) {
      event.preventDefault();
      lastElement.focus();
    } else if (!event.shiftKey && document.activeElement === lastElement) {
      event.preventDefault();
      firstElement.focus();
    }
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  useEffect(() => {
    if (!open) {
      return;
    }

    const frame = window.requestAnimationFrame(() => {
      firstMenuLinkRef.current?.focus();
    });

    return () => {
      window.cancelAnimationFrame(frame);
    };
  }, [open]);

  useEffect(() => {
    if (!open) {
      return;
    }

    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeMenu();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, closeMenu]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
        scrolled
          ? "border-b border-white/12 bg-[#0a1128]/90 shadow-card backdrop-blur-2xl"
          : "border-b border-transparent bg-linear-to-b from-[#0a1128]/60 to-transparent"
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
                className="group relative rounded-full px-4 py-2 text-sm font-semibold text-ink-muted transition-colors duration-200 hover:text-white"
              >
                {link.label}
                <span className="absolute inset-x-4 -bottom-0.5 h-0.5 origin-left scale-x-0 rounded-full bg-linear-to-r from-brand-violet via-brand-blue to-brand-cyan transition-transform duration-300 group-hover:scale-x-100" />
              </a>
            </li>
          ))}
          <li>
            <Link
              href="/draft"
              className={`group relative rounded-full px-4 py-2 text-sm font-semibold transition-colors duration-200 ${
                pathname === "/draft"
                  ? "text-white"
                  : "text-ink-muted hover:text-white"
              }`}
            >
              Draft Setup
              <span
                className={`absolute inset-x-4 -bottom-0.5 h-0.5 origin-left rounded-full bg-linear-to-r from-brand-violet via-brand-blue to-brand-cyan transition-transform duration-300 ${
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
              className={`group relative rounded-full px-4 py-2 text-sm font-semibold transition-colors duration-200 ${
                pathname === "/arena"
                  ? "text-white"
                  : "text-ink-muted hover:text-white"
              }`}
            >
              Draft Arena
              <span
                className={`absolute inset-x-4 -bottom-0.5 h-0.5 origin-left rounded-full bg-linear-to-r from-brand-violet via-brand-blue to-brand-cyan transition-transform duration-300 ${
                  pathname === "/arena"
                    ? "scale-x-100"
                    : "scale-x-0 group-hover:scale-x-100"
                }`}
              />
            </Link>
          </li>
        </ul>

        <div className="hidden items-center gap-3 lg:flex">
          <span
            aria-disabled="true"
            title="Sign in is coming soon"
            className="rounded-full border border-white/16 bg-white/[0.055] px-5 py-2.5 text-sm font-semibold text-ink-faint"
          >
            Sign In · Soon
          </span>
          <Link
            href="/draft"
            className="button-primary group relative inline-flex min-h-11 items-center gap-2 overflow-hidden rounded-full px-6 text-sm font-bold tracking-[0.08em] uppercase transition-all duration-300 hover:-translate-y-0.5 hover:brightness-110"
          >
            <span className="pointer-events-none absolute inset-0 -translate-x-full bg-linear-to-r from-transparent via-white/35 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
            <span className="relative z-10">Play Now</span>
          </Link>
        </div>

        <button
          ref={menuButtonRef}
          type="button"
          onClick={() => (open ? closeMenu() : setOpen(true))}
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? "Close menu" : "Open menu"}
          className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-white/18 bg-white/[0.08] text-white transition-colors hover:bg-white/[0.15] lg:hidden"
        >
          {open ? (
            <CloseGlyph className="h-5 w-5" />
          ) : (
            <MenuGlyph className="h-5 w-5" />
          )}
        </button>
      </nav>

      <div
        ref={menuRef}
        id="mobile-nav"
        aria-hidden={!open}
        inert={!open}
        onKeyDown={handleMenuKeyDown}
        className={`border-t border-white/12 bg-[#0a1128]/98 shadow-card backdrop-blur-2xl transition-[max-height,opacity] duration-400 lg:hidden ${
          open
            ? "max-h-[calc(100dvh-4.75rem)] overflow-y-auto overscroll-contain opacity-100"
            : "max-h-0 overflow-hidden opacity-0"
        }`}
      >
        <ul className="flex flex-col gap-1 px-5 py-5 sm:px-8">
          {NAV_LINKS.map((link, index) => (
            <li key={link.href}>
              <a
                ref={index === 0 ? firstMenuLinkRef : undefined}
                href={sectionHref(link.href)}
                onClick={closeMenu}
                tabIndex={open ? 0 : -1}
                className="block rounded-xl px-4 py-3 font-display text-lg font-bold tracking-[0.12em] text-ink-muted uppercase transition-colors hover:bg-white/10 hover:text-white"
              >
                {link.label}
              </a>
            </li>
          ))}
          <li>
            <Link
              href="/draft"
              onClick={closeMenu}
              tabIndex={open ? 0 : -1}
              className="block rounded-xl px-4 py-3 font-display text-lg font-bold tracking-[0.12em] text-ink-muted uppercase transition-colors hover:bg-white/10 hover:text-white"
            >
              Draft Setup
            </Link>
          </li>
          <li>
            <Link
              href="/arena"
              onClick={closeMenu}
              tabIndex={open ? 0 : -1}
              className="block rounded-xl px-4 py-3 font-display text-lg font-bold tracking-[0.12em] text-ink-muted uppercase transition-colors hover:bg-white/10 hover:text-white"
            >
              Draft Arena
            </Link>
          </li>
          <li className="mt-3 flex flex-col gap-2 border-t border-white/12 pt-4">
            <span
              aria-disabled="true"
              title="Sign in is coming soon"
              className="rounded-xl border border-white/16 bg-white/[0.05] px-4 py-3 text-center text-sm font-semibold text-ink-faint"
            >
              Sign In · Soon
            </span>
            <Link
              href="/draft"
              onClick={closeMenu}
              tabIndex={open ? 0 : -1}
              className="button-primary rounded-xl px-4 py-3 text-center text-sm font-bold tracking-[0.1em] uppercase transition-all duration-300 active:scale-[0.99]"
            >
              Play Now
            </Link>
          </li>
        </ul>
      </div>
    </header>
  );
}
