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
  { href: "/", label: "Work" },
  { href: "/archive", label: "Archive" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

const MOBILE_NAV_ITEMS = [
  { href: "/", label: "Work", num: "01" },
  { href: "/about", label: "About", num: "02" },
  { href: "/archive", label: "Archive", num: "03" },
  { href: "/contact", label: "Contact", num: "04" },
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
    document.body.style.overflow = open ? "hidden" : "";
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
        {/* Left: Monogram + live clock */}
        <div className="flex items-center gap-3 shrink-0">
          <Link
            href="/"
            aria-label="Joel Akinlosotu — Home"
            className="group inline-flex items-center gap-3 min-h-[44px]"
          >
            <span className="studio-mark">JA</span>
            <span className="hidden lg:inline text-[13px] font-medium tracking-[-0.01em] text-[var(--foreground)] whitespace-nowrap">
              Joel Akinlosotu
            </span>
          </Link>

          <span className="inline-flex md:hidden items-center gap-1.5" aria-label="Open for projects">
            <span
              className="w-1.5 h-1.5 rounded-full bg-[var(--primary)] availability-dot"
              aria-hidden="true"
            />
            <span className="sr-only">Open for projects</span>
          </span>

          <div className="hidden md:flex items-center gap-2.5 ml-2 pl-4 border-l border-[var(--border)]">
            <LiveTime compact />
            <span className="text-[var(--border)]" aria-hidden="true">/</span>
            <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--muted-foreground)] whitespace-nowrap">
              <span
                className="w-1.5 h-1.5 rounded-full bg-[var(--primary)] availability-dot shrink-0"
                aria-hidden="true"
              />
              Open for work
            </span>
          </div>
        </div>

        {/* Right Desktop: Navigation + Search trigger */}
        <div className="hidden md:flex items-center gap-7 shrink-0">
          <nav aria-label="Primary" className="flex items-center gap-6">
            {NAV_ITEMS.map((item) => {
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`relative inline-flex items-center min-h-[44px] text-[13px] font-medium tracking-[0.01em] transition-colors ${
                    isActive
                      ? "text-[var(--foreground)]"
                      : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute bottom-[10px] left-0 right-0 h-[1.5px] bg-[var(--primary)]"
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          <button
            ref={desktopPillRef}
            type="button"
            onClick={openFromDesktopPill}
            aria-label="Open command palette"
            className="btn-secondary !px-3 !py-2 !gap-2 min-h-[38px] font-mono text-[11px]"
          >
            <Search size={13} className="text-[var(--muted-foreground)]" aria-hidden="true" />
            {platform === "mac" && (
              <span className="flex items-center gap-1">
                <kbd className="px-1.5 py-0.5 text-[10px] leading-none border border-[var(--border)] bg-[var(--background)] rounded-[2px]">
                  ⌘
                </kbd>
                <kbd className="px-1.5 py-0.5 text-[10px] leading-none border border-[var(--border)] bg-[var(--background)] rounded-[2px]">
                  K
                </kbd>
              </span>
            )}
            {platform === "other" && (
              <span className="flex items-center gap-1">
                <kbd className="px-1.5 py-0.5 text-[10px] leading-none border border-[var(--border)] bg-[var(--background)] rounded-[2px]">
                  Ctrl
                </kbd>
                <kbd className="px-1.5 py-0.5 text-[10px] leading-none border border-[var(--border)] bg-[var(--background)] rounded-[2px]">
                  K
                </kbd>
              </span>
            )}
            {platform === "neutral" && (
              <kbd className="px-1.5 py-0.5 text-[10px] leading-none border border-[var(--border)] bg-[var(--background)] rounded-[2px]">
                K
              </kbd>
            )}
          </button>
        </div>

        {/* Right Mobile: Menu trigger */}
        <div className="flex md:hidden items-center gap-2 shrink-0">
          <button
            ref={mobileMenuBtnRef}
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Open menu"
            aria-expanded={open}
            className="btn-secondary !px-3.5 !py-2 !gap-2 min-w-[44px] min-h-[40px] text-xs uppercase tracking-[0.08em]"
          >
            <Menu size={15} aria-hidden="true" />
            <span>Menu</span>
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
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-[100] md:hidden flex flex-col bg-[var(--obsidian)] text-[var(--obsidian-ink)] overflow-y-auto"
          >
            <div className="flex items-center justify-between px-6 min-h-[68px] py-3 border-b border-[var(--obsidian-rule)]">
              <Link
                href="/"
                aria-label="Joel Akinlosotu — Home"
                onClick={() => setOpen(false)}
                className="inline-flex items-center gap-3 min-h-[44px]"
              >
                <span className="inline-flex items-center justify-center w-9 h-9 border border-[var(--obsidian-ink)]/30 bg-[var(--obsidian-ink)] text-[var(--obsidian)] font-serif text-base font-medium rounded-[2px]">
                  JA
                </span>
                <span className="text-sm font-medium text-[var(--obsidian-ink)]">
                  Joel Akinlosotu
                </span>
              </Link>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close menu"
                className="btn-ghost-dark !px-3.5 !py-2 !gap-1.5 min-h-[40px] text-xs uppercase tracking-[0.08em]"
              >
                <X size={15} aria-hidden="true" />
                <span>Close</span>
              </button>
            </div>

            <div className="flex items-center justify-between gap-2 px-6 py-3 border-b border-[var(--obsidian-rule)] font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--obsidian-muted)]">
              <span>Index</span>
              <span className="inline-flex items-center gap-2 whitespace-nowrap">
                <span
                  className="w-1.5 h-1.5 rounded-full bg-[var(--obsidian-accent)] availability-dot shrink-0"
                  aria-hidden="true"
                />
                <LiveTime compact />
              </span>
            </div>

            <nav aria-label="Mobile navigation" className="flex-1 flex flex-col justify-center px-6 py-6">
              {MOBILE_NAV_ITEMS.map((item, i) => {
                const isActive =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(item.href);
                return (
                  <m.div
                    key={item.href}
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.28, delay: 0.04 + i * 0.045, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <Link
                      href={item.href}
                      onClick={() => setOpen(false)}
                      className={`group flex items-center justify-between gap-4 py-5 border-b border-[var(--obsidian-rule)] ${
                        i === 0 ? "border-t" : ""
                      } transition-colors ${
                        isActive
                          ? "text-[var(--obsidian-accent)]"
                          : "text-[var(--obsidian-ink)] hover:text-[var(--obsidian-accent)]"
                      }`}
                    >
                      <span className="flex items-baseline gap-4 min-w-0">
                        <span className="font-mono text-xs tabular-nums text-[var(--obsidian-muted)]">
                          {item.num}
                        </span>
                        <span className="font-serif text-[2.5rem] leading-none tracking-[-0.03em]">
                          {item.label}
                        </span>
                      </span>

                      <span className="flex items-center gap-3 shrink-0">
                        {isActive && (
                          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--obsidian-accent)]">
                            Current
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

            <div className="px-6 pt-5 pb-7 border-t border-[var(--obsidian-rule)] bg-[var(--obsidian-surface)] space-y-3">
              <Link
                href="/contact"
                onClick={() => setOpen(false)}
                className="btn-vermilion w-full justify-between !py-3.5 text-sm"
              >
                <span>Start a project</span>
                <ArrowRight size={15} aria-hidden="true" />
              </Link>

              <button
                type="button"
                onClick={openFromMobileDrawer}
                className="btn-ghost-dark w-full justify-between !py-3 font-mono text-xs"
              >
                <span className="inline-flex items-center gap-2">
                  <Search size={14} aria-hidden="true" />
                  <span>Search projects &amp; pages…</span>
                </span>
                <span className="text-[10px] text-[var(--obsidian-muted)] tabular-nums">
                  {projects.length} works
                </span>
              </button>

              <div className="pt-2 flex items-center justify-between gap-2 font-mono text-[11px] text-[var(--obsidian-muted)]">
                <a
                  href="mailto:hello@joelakinlosotu.xyz"
                  className="hover:text-[var(--obsidian-accent)] transition-colors truncate"
                >
                  hello@joelakinlosotu.xyz
                </a>
                <span className="uppercase tracking-[0.1em] shrink-0">Lagos · NG</span>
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
