"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { Menu, X, Search } from "lucide-react";
import { m, AnimatePresence } from "framer-motion";
import { CoffeeToggle } from "@/components/coffee-toggle";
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
  }, []);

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

        {/* Zone 3 (Right Desktop): Primary nav + Cmd+K pill + CoffeeToggle */}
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
            className="inline-flex items-center justify-center gap-1 min-w-[44px] min-h-[44px] px-2.5 border border-[var(--border)]/40 text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:border-[var(--border)] text-xs cursor-pointer"
            style={{ fontFamily: "var(--font-mono)" }}
          >
            {platform === "mac" && (
              <>
                <kbd className="px-1 py-0.5 text-[11px] leading-none border border-[var(--border)]/30">
                  ⌘
                </kbd>
                <kbd className="px-1 py-0.5 text-[11px] leading-none border border-[var(--border)]/30">
                  K
                </kbd>
              </>
            )}
            {platform === "other" && (
              <>
                <kbd className="px-1 py-0.5 text-[11px] leading-none border border-[var(--border)]/30">
                  Ctrl
                </kbd>
                <kbd className="px-1 py-0.5 text-[11px] leading-none border border-[var(--border)]/30">
                  K
                </kbd>
              </>
            )}
            {platform === "neutral" && (
              <kbd className="px-1 py-0.5 text-[11px] leading-none border border-[var(--border)]/30">
                K
              </kbd>
            )}
          </button>

          <CoffeeToggle />
        </div>

        {/* Zone 3 (Right Mobile): CoffeeToggle + Menu button */}
        <div className="flex md:hidden items-center gap-2 shrink-0">
          <CoffeeToggle />
          <button
            ref={mobileMenuBtnRef}
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Open menu"
            className="inline-flex items-center justify-center min-w-[44px] min-h-[44px]"
          >
            <Menu size={20} />
          </button>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <m.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-[100] md:hidden flex flex-col bg-[var(--background)] text-[var(--foreground)]"
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--border)]">
              <Link
                href="/"
                aria-label="Joel Akinlosotu — Home"
                onClick={() => setOpen(false)}
                className="group inline-flex items-center min-w-[44px] min-h-[44px] py-1"
              >
                <span className="hanko-stamp">JA</span>
              </Link>
              <div className="flex items-center gap-2">
                <CoffeeToggle className="border-[var(--border)] text-[var(--foreground)]" />
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close menu"
                  className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] text-[var(--foreground)]"
                >
                  <X size={22} />
                </button>
              </div>
            </div>

            <nav aria-label="Mobile navigation" className="flex-1 flex flex-col justify-center px-5">
              {NAV_ITEMS.map((item, i) => {
                const isActive = pathname === item.href;
                return (
                  <m.div
                    key={item.href}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3, delay: 0.1 + i * 0.05 }}
                  >
                    <Link
                      href={item.href}
                      onClick={() => setOpen(false)}
                      className={`block py-4 text-2xl font-medium uppercase tracking-[0.04em] transition-colors ${
                        isActive ? "text-[var(--primary)] underline decoration-dashed underline-offset-8" : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                      }`}
                      style={{ fontFamily: "var(--font-sans)" }}
                    >
                      {item.label}
                    </Link>
                  </m.div>
                );
              })}

              <button
                type="button"
                onClick={openFromMobileDrawer}
                className="mt-4 inline-flex items-center gap-3 min-h-[44px] py-3 px-4 border border-dashed border-[var(--border)] text-left text-sm uppercase tracking-[0.06em] text-[var(--foreground)] hover:border-[var(--primary)] transition-colors"
                style={{ fontFamily: "var(--font-mono)" }}
              >
                <Search size={16} aria-hidden="true" />
                <span>Search / Jump to…</span>
              </button>
            </nav>

            <div className="px-5 py-6 border-t border-[var(--border)]">
              <p
                className="text-[10px] uppercase tracking-[0.1em] text-[var(--muted-foreground)]"
                style={{ fontFamily: "var(--font-mono)" }}
              >
                * Coded by hand, backed by coffee
              </p>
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
