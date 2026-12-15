"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";

import { LocaleSwitcher } from "@/components/locale-switcher";

export interface ShellNavItem {
  href: string;
  label: string;
}

const DEFAULT_NAV_ITEMS: readonly ShellNavItem[] = [
  { href: "/", label: "Overview" },
  { href: "/#capabilities", label: "Capabilities" },
  { href: "/#languages", label: "Languages" },
  { href: "/help", label: "Help & Integrity" },
];

export interface AppShellProps {
  children: ReactNode;
  navItems?: readonly ShellNavItem[];
  sidebar?: ReactNode;
}

function isLinkActive(pathname: string | null, href: string): boolean {
  if (!pathname || href.includes("#")) {
    return href === "/" && pathname === "/";
  }
  return pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));
}

/**
 * Responsive application shell establishing navigation landmarks, keyboard
 * skip link, Escape-accessible mobile drawer, and locale switcher.
 */
export function AppShell({
  children,
  navItems = DEFAULT_NAV_ITEMS,
  sidebar,
}: AppShellProps) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const toggleButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!menuOpen) {
      return;
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMenuOpen(false);
        toggleButtonRef.current?.focus();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [menuOpen]);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-indigo-700 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white focus:outline-none focus:ring-2 focus:ring-indigo-400"
      >
        Skip to main content
      </a>

      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-xs">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-3 py-3 sm:flex-nowrap sm:gap-4 sm:px-6 sm:py-3.5">
          <Link
            href="/"
            className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 rounded-md"
          >
            <span
              aria-hidden="true"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-700 text-sm font-bold text-white"
            >
              UB
            </span>
            <span>UniBridge</span>
          </Link>

          <nav aria-label="Primary" className="hidden md:flex items-center gap-5">
            {navItems.map((item) => {
              const active = isLinkActive(pathname, item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`rounded-md px-2 py-1 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 ${
                    active
                      ? "bg-indigo-50 text-indigo-800"
                      : "text-slate-700 hover:bg-slate-100 hover:text-indigo-700"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <LocaleSwitcher />
            <button
              ref={toggleButtonRef}
              type="button"
              aria-label={
                menuOpen ? "Close navigation menu" : "Open navigation menu"
              }
              aria-expanded={menuOpen}
              aria-controls="mobile-primary-nav"
              onClick={() => setMenuOpen((prev) => !prev)}
              className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 md:hidden"
            >
              {menuOpen ? "Close" : "Menu"}
            </button>
          </div>
        </div>

        {menuOpen ? (
          <nav
            id="mobile-primary-nav"
            aria-label="Mobile navigation"
            className="border-t border-slate-200 bg-slate-50 px-4 py-3 md:hidden"
          >
            <ul className="space-y-1.5">
              {navItems.map((item) => {
                const active = isLinkActive(pathname, item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      onClick={() => setMenuOpen(false)}
                      className={`block rounded-md px-3 py-2 text-sm font-medium ${
                        active
                          ? "bg-indigo-50 text-indigo-800"
                          : "text-slate-800 hover:bg-indigo-50 hover:text-indigo-700"
                      }`}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        ) : null}
      </header>

      <div className="flex-1 mx-auto flex w-full max-w-6xl gap-6 px-4 py-8 sm:px-6">
        {sidebar ? (
          <aside
            aria-label="Section navigation"
            className="hidden lg:block w-60 shrink-0"
          >
            {sidebar}
          </aside>
        ) : null}
        <main id="main-content" className="min-w-0 flex-1">
          {children}
        </main>
      </div>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-6 text-xs text-slate-600 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>UniBridge — AI + Human-Powered University Learning Ecosystem</p>
          <p>
            Web foundation shell • Multi-language support planned: English,
            தமிழ், සිංහල
          </p>
        </div>
      </footer>
    </div>
  );
}
