"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { normalizeRoutePath } from "@/lib/route-label";

const DONE_MS = 520;

/**
 * Minimal architectural top progress bar shown during client-side route transitions.
 * Non-blocking and skipped under prefers-reduced-motion.
 */
export function RouteCurtain({
  projectTitles: _projectTitles,
}: {
  projectTitles: Record<string, string>;
}) {
  const pathname = usePathname();
  const [navKey, setNavKey] = useState(0);
  const [active, setActive] = useState(false);
  const timerRef = useRef<number | null>(null);
  const prevPathnameRef = useRef(pathname);

  useEffect(() => {
    const clear = () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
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
      if (normalizeRoutePath(dest.pathname) === normalizeRoutePath(window.location.pathname)) {
        return;
      }

      clear();
      setNavKey((k) => k + 1);
      setActive(true);
      timerRef.current = window.setTimeout(() => {
        setActive(false);
        timerRef.current = null;
      }, DONE_MS + 1200);
    };

    document.addEventListener("click", handleClick, true);
    return () => {
      document.removeEventListener("click", handleClick, true);
      clear();
    };
  }, []);

  useEffect(() => {
    if (pathname === prevPathnameRef.current) return;
    prevPathnameRef.current = pathname;

    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      setActive(false);
      timerRef.current = null;
    }, DONE_MS);
  }, [pathname]);

  if (!active) return null;

  return <div key={navKey} className="route-progress-bar" aria-hidden="true" />;
}
