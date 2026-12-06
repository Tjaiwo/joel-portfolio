"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { Menu, X, Search, ArrowRight } from "lucide-react";
import { m, AnimatePresence } from "framer-motion";
import { LiveTime } from "@/components/live-time";
import type { CommandProjectItem } from "@/components/command-palette";

const CommandPalette = dynamic(() => import("@/components/command-palette"), {
  ssr: false,
});

const LazyToaster = dynamic(
  () => import("@/components/ui/toaster").then((mod) => mod.Toaster),
  { ssr: false }
);

const NAV_ITEMS = [
  { href: "/", label: "WORK" },
  { href: "/about", label: "ABOUT" },
  { href: "/contact", label: "CONTACT" },
];

const MOBILE_NAV_ITEMS = [
  { href: "/", label: "WORK", num: "01" },
  { href: "/about", label: "ABOUT", num: "02" },
  { href: "/archive", label: "ARCHIVE", num: "03" },
  { href: "/contact", label: "CONTACT", num: "04" },
];

export function TopNav({ projects }: { projects: CommandProjectItem[] }) {
  const [open, setOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [paletteLoaded, setPaletteLoaded] = useState(false);
  const [platform, setPlatform] = useState<"neutral" | "mac" | "other">("neutral");
  const pathname = usePathname();
  const desktopPillRef = useRef<HTMLButtonElement>(null);
  const mobileMenuBtnRef = useRef<HTMLButtonElement>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const isMac = /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent);
    setPlatform(isMac ? "mac" : "other");
  }, []);

  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && open) {
        setOpen(false);
        requestAnimationFrame(() => mobileMenuBtnRef.current?.focus());
        return;
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        returnFocusRef.current =
          window.innerWidth < 768 ? mobileMenuBtnRef.current : desktopPillRef.current;
        setPaletteLoaded(true);
        setOpen(false);
        setPaletteOpen((prev) => !prev);
      }
    };
    const onOpenPalette = () => {
      returnFocusRef.current =
        window.innerWidth < 768 ? mobileMenuBtnRef.current : desktopPillRef.current;
      setPaletteLoaded(true);
      setOpen(false);
      setPaletteOpen(true);
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("ja-open-palette", onOpenPalette);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("ja-open-palette", onOpenPalette);
    };
  }, [open]);

  const openFromDesktopPill = () => {
    returnFocusRef.current = desktopPillRef.current;
    setPaletteLoaded(true);
    setPaletteOpen(true);
  };

  const openFromMobileDrawer = () => {
    returnFocusRef.current = mobileMenuBtnRef.current;
    setOpen(false);
    setPaletteLoaded(true);
    setPaletteOpen(true);
  };

  return (
    <>
      <header className="top-nav">
        {/* Zone 1 (Left): Hanko stamp logo + Mobile availability indicator */}
        <div className="flex items-center gap-3 shrink-0">
          <Link
            href="/"
            aria-label="Joel Akinlosotu — Home"
            className="group inline-flex items-center min-w-[44px] min-h-[44px] py-1"
          >
            <span className="hanko-stamp">JA</span>
          </Link>

          <span className="inline-flex md:hidden items-center gap-1.5" aria-label="Available for Q1">
            <span
              className="w-2 h-2 rounded-full bg-[var(--primary)] availability-dot"
              aria-hidden="true"
            />
            <span className="sr-only">Available for Q1</span>
          </span>

          {/* Zone 2 (Desktop Telemetry): Live WAT clock + availability */}
          <div
            className="hidden md:flex items-center gap-2.5 ml-2 pl-4 border-l border-dashed border-[var(--border)]/30"
            style={{ fontFamily: "var(--font-mono)" }}
          >
            <LiveTime compact />
            <span className="text-[var(--muted-foreground)]" aria-hidden="true">
              ·
            </span>
            <span className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.08em] text-[var(--muted-foreground)] whitespace-nowrap">
              <span
                className="w-1.5 h-1.5 rounded-full bg-[var(--primary)] availability-dot shrink-0"
                aria-hidden="true"
              />
              AVAILABLE FOR Q1
            </span>
          </div>
        </div>

        {/* Zone 3 (Right Desktop): Primary nav + Cmd+K pill */}
        <div className="hidden md:flex items-center gap-5 shrink-0">
          <nav aria-label="Primary" className="flex items-center gap-6">
            {NAV_ITEMS.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`inline-flex items-center min-h-[44px] text-xs uppercase tracking-[0.08em] transition-colors ${
                    isActive
                      ? "text-primary"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                  style={{ fontFamily: "var(--font-sans)" }}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <button
            ref={desktopPillRef}
            type="button"
            onClick={openFromDesktopPill}
            aria-label="Open command palette"
            className="manga-button-secondary !px-3 !py-1.5 !gap-1.5 min-w-[44px] min-h-[42px] text-xs"
            style={{ fontFamily: "var(--font-mono)" }}
          >
            {platform === "mac" && (
              <>
                <kbd className="px-1.5 py-0.5 text-[11px] leading-none border border-current/35">
                  ⌘
                </kbd>
                <kbd className="px-1.5 py-0.5 text-[11px] leading-none border border-current/35">
                  K
                </kbd>
              </>
            )}
            {platform === "other" && (
              <>
                <kbd className="px-1.5 py-0.5 text-[11px] leading-none border border-current/35">
                  Ctrl
                </kbd>
                <kbd className="px-1.5 py-0.5 text-[11px] leading-none border border-current/35">
                  K
                </kbd>
              </>
            )}
            {platform === "neutral" && (
              <kbd className="px-1.5 py-0.5 text-[11px] leading-none border border-current/35">
                K
              </kbd>
            )}
          </button>
        </div>

        {/* Zone 3 (Right Mobile): Menu button */}
        <div className="flex md:hidden items-center gap-2 shrink-0">
          <button
            ref={mobileMenuBtnRef}
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Open menu"
            aria-expanded={open}
            className="manga-button-secondary !px-3 !py-1.5 !gap-1.5 min-w-[44px] min-h-[42px] text-xs"
            style={{ fontFamily: "var(--font-mono)" }}
          >
            <Menu size={16} aria-hidden="true" />
            <span>MENU</span>
          </button>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <m.div
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation menu"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[100] md:hidden flex flex-col bg-[var(--background)] text-[var(--foreground)] overflow-y-auto"
          >
            <div className="halftone" aria-hidden="true" />

            <div className="relative z-10 flex items-center justify-between px-6 min-h-[68px] py-3 bg-[var(--background)] border-b border-dashed border-[var(--primary)]">
              <Link
                href="/"
                aria-label="Joel Akinlosotu — Home"
                onClick={() => setOpen(false)}
                className="group inline-flex items-center min-w-[44px] min-h-[44px] py-1"
              >
                <span className="hanko-stamp">JA</span>
              </Link>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close menu"
                className="manga-button-secondary !px-3 !py-1.5 !gap-1.5 min-w-[44px] min-h-[42px] text-xs"
                style={{ fontFamily: "var(--font-mono)" }}
              >
                <X size={16} aria-hidden="true" />
                <span>CLOSE</span>
              </button>
            </div>

            <div
              className="relative z-10 flex items-center justify-between gap-2 px-6 py-2.5 border-b border-dashed border-[var(--border)]/35 bg-[var(--card)]/85 text-[11px] uppercase tracking-[0.1em] text-[var(--muted-foreground)]"
              style={{ fontFamily: "var(--font-mono)" }}
            >
              <span>ISSUE // NAV</span>
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                <span
                  className="w-1.5 h-1.5 rounded-full bg-[var(--primary)] availability-dot shrink-0"
                  aria-hidden="true"
                />
                <LiveTime compact /> · AVAILABLE FOR Q1
              </span>
            </div>

            <nav aria-label="Mobile navigation" className="relative z-10 flex-1 flex flex-col justify-center px-6 py-4">
              {MOBILE_NAV_ITEMS.map((item, i) => {
                const isActive = pathname === item.href;
                return (
                  <m.div
                    key={item.href}
                    initial={{ opacity: 0, x: -16 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.25, delay: 0.05 + i * 0.04 }}
                  >
                    <Link
                      href={item.href}
                      onClick={() => setOpen(false)}
                      className={`group flex items-center justify-between gap-4 py-4 border-b border-dashed border-[var(--border)]/35 ${
                        i === 0 ? "border-t" : ""
                      } transition-colors ${
                        isActive
                          ? "text-[var(--primary)]"
                          : "text-[var(--foreground)] hover:text-[var(--primary)]"
                      }`}
                    >
                      <span className="flex items-baseline gap-4 min-w-0">
                        <span
                          className="text-xs font-bold tabular-nums tracking-[0.12em] text-[var(--muted-foreground)] group-hover:text-[var(--primary)]"
                          style={{ fontFamily: "var(--font-mono)" }}
                        >
                          {item.num}
                        </span>
                        <span
                          className="text-[2.5rem] leading-none uppercase tracking-[0.03em]"
                          style={{ fontFamily: "var(--font-manga-heading)" }}
                        >
                          {item.label}
                        </span>
                      </span>

                      <span className="flex items-center gap-2.5 shrink-0">
                        {isActive && (
                          <span
                            className="px-2 py-0.5 border-2 border-[var(--border)] bg-[var(--primary)] text-[var(--primary-foreground)] text-[10px] font-bold uppercase tracking-[0.12em] -rotate-2"
                            style={{ fontFamily: "var(--font-mono)" }}
                          >
                            NOW
                          </span>
                        )}
                        <ArrowRight
                          size={18}
                          aria-hidden="true"
                          className="transition-transform group-hover:translate-x-1"
                        />
                      </span>
                    </Link>
                  </m.div>
                );
              })}
            </nav>

            <div className="relative z-10 px-6 pt-5 pb-6 border-t-4 border-[var(--border)] bg-[var(--card)] space-y-3">
              <Link
                href="/contact"
                onClick={() => setOpen(false)}
                className="manga-button w-full justify-between text-base"
              >
                <span>Start a project</span>
                <ArrowRight size={16} aria-hidden="true" />
              </Link>

              <button
                type="button"
                onClick={openFromMobileDrawer}
                className="manga-button-secondary w-full justify-between !py-3 text-xs"
                style={{ fontFamily: "var(--font-mono)" }}
              >
                <span className="inline-flex items-center gap-2">
                  <Search size={15} aria-hidden="true" />
                  <span>Search / Jump to…</span>
                </span>
                <span className="text-[10px] opacity-75">{projects.length} WORKS</span>
              </button>

              <div
                className="pt-1 flex items-center justify-between gap-2 text-[11px] text-[var(--muted-foreground)]"
                style={{ fontFamily: "var(--font-mono)" }}
              >
                <a
                  href="mailto:hello@joelakinlosotu.xyz"
                  className="hover:text-[var(--primary)] transition-colors truncate"
                >
                  hello@joelakinlosotu.xyz
                </a>
                <span className="uppercase tracking-[0.1em] shrink-0">LAGOS · NG</span>
              </div>
            </div>
          </m.div>
        )}
      </AnimatePresence>

      {paletteLoaded && (
        <>
          <CommandPalette
            open={paletteOpen}
            onOpenChange={setPaletteOpen}
            projects={projects}
            returnFocusTo={returnFocusRef}
          />
          <LazyToaster />
        </>
      )}
    </>
  );
}
