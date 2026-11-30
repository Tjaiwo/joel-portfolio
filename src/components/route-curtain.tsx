"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, m } from "framer-motion";
import { easings } from "@/motion/tokens";

const STATIC_LABELS: Record<string, string> = {
  "/": "HOME",
  "/about": "ABOUT",
  "/archive": "ARCHIVE",
  "/contact": "CONTACT",
};

const IN_DURATION = 0.14;
const OUT_DURATION = 0.28;
const MIN_SHOW_MS = 140;
const FAILSAFE_MS = 2500;

function normalizePath(pathname: string): string {
  if (!pathname || pathname === "/") return "/";
  return pathname.endsWith("/") ? pathname.slice(0, -1) : pathname;
}

function resolveRouteLabel(
  pathname: string,
  projectTitles: Record<string, string>
): string {
  const cleanPath = normalizePath(pathname);
  if (STATIC_LABELS[cleanPath]) return STATIC_LABELS[cleanPath];

  if (cleanPath.startsWith("/projects/")) {
    const slug = cleanPath.slice("/projects/".length).split("/")[0] ?? "";
    const matched = projectTitles[slug];
    if (matched) return matched.toUpperCase();
  }

  const fallback = cleanPath.replace(/^\/+/, "").replace(/-/g, " ").trim();
  return fallback ? fallback.toUpperCase() : "HOME";
}

/**
 * Full-viewport editorial curtain displayed only during client-side link transitions.
 * Starts hidden on cold load (zero LCP impact) and is completely skipped under reduced motion.
 */
export function RouteCurtain({
  projectTitles,
}: {
  projectTitles: Record<string, string>;
}) {
  const pathname = usePathname();
  const [curtain, setCurtain] = useState<{ visible: boolean; label: string }>({
    visible: false,
    label: "",
  });

  const prevPathnameRef = useRef(pathname);
  const shownAtRef = useRef(0);
  const hideTimerRef = useRef<number | null>(null);
  const failsafeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const clearTimers = () => {
      if (hideTimerRef.current !== null) {
        window.clearTimeout(hideTimerRef.current);
        hideTimerRef.current = null;
      }
      if (failsafeTimerRef.current !== null) {
        window.clearTimeout(failsafeTimerRef.current);
        failsafeTimerRef.current = null;
      }
    };

    const handleClick = (event: MouseEvent) => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const target = event.target;
      if (!(target instanceof Element)) return;
      const anchor = target.closest("a");
      if (!anchor) return;

      const hrefAttr = anchor.getAttribute("href");
      if (!hrefAttr) return;
      if (anchor.hasAttribute("download")) return;
      if (anchor.target && anchor.target !== "_self") return;
      if (
        hrefAttr.startsWith("#") ||
        /^(https?:|mailto:|tel:|javascript:)/i.test(hrefAttr)
      ) {
        return;
      }

      let dest: URL;
      try {
        dest = new URL(anchor.href, window.location.href);
      } catch {
        return;
      }

      if (dest.origin !== window.location.origin) return;
      if (normalizePath(dest.pathname) === normalizePath(window.location.pathname)) {
        return;
      }

      clearTimers();
      shownAtRef.current = performance.now();
      setCurtain({
        visible: true,
        label: resolveRouteLabel(dest.pathname, projectTitles),
      });

      failsafeTimerRef.current = window.setTimeout(() => {
        failsafeTimerRef.current = null;
        setCurtain((prev) => (prev.visible ? { ...prev, visible: false } : prev));
      }, FAILSAFE_MS);
    };

    document.addEventListener("click", handleClick, true);
    return () => {
      document.removeEventListener("click", handleClick, true);
      clearTimers();
    };
  }, [projectTitles]);

  useEffect(() => {
    if (pathname === prevPathnameRef.current) return;
    prevPathnameRef.current = pathname;

    if (failsafeTimerRef.current !== null) {
      window.clearTimeout(failsafeTimerRef.current);
      failsafeTimerRef.current = null;
    }
    if (hideTimerRef.current !== null) {
      window.clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }

    const elapsed = performance.now() - shownAtRef.current;
    const remaining = Math.max(0, MIN_SHOW_MS - elapsed);

    hideTimerRef.current = window.setTimeout(() => {
      hideTimerRef.current = null;
      setCurtain((prev) => (prev.visible ? { ...prev, visible: false } : prev));
    }, remaining);
  }, [pathname]);

  return (
    <AnimatePresence>
      {curtain.visible && (
        <m.div
          key="route-curtain"
          className="route-curtain"
          role="presentation"
          aria-hidden="true"
          data-visible="true"
          initial={{ opacity: 1, clipPath: "polygon(0 0, 0 0, -20% 100%, -20% 100%)" }}
          animate={{
            opacity: 1,
            clipPath: "polygon(0 0, 120% 0, 100% 100%, -20% 100%)",
            transition: { duration: IN_DURATION, ease: easings.editorial },
          }}
          exit={{
            opacity: 1,
            clipPath: "polygon(120% 0, 120% 0, 100% 100%, 100% 100%)",
            transition: { duration: OUT_DURATION, ease: easings.editorial },
          }}
        >
          <m.span
            className="route-curtain-label"
            initial={{ opacity: 0, x: -24 }}
            animate={{
              opacity: 1,
              x: 0,
              transition: { duration: IN_DURATION, ease: easings.editorial },
            }}
            exit={{
              opacity: 0,
              x: 24,
              transition: { duration: 0.18, ease: easings.editorial },
            }}
          >
            <span className="text-[#E06B56]">[JA]</span>
            <span className="opacity-40">/</span>
            <span>{curtain.label}</span>
          </m.span>
        </m.div>
      )}
    </AnimatePresence>
  );
}
