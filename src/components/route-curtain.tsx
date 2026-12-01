"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { NinjaSlashStage, type SlashPhase } from "@/components/ninja-slash-stage";
import { normalizeRoutePath, resolveRouteTitle } from "@/lib/route-label";

const MIN_SHOW_MS = 130;
const SLASH_MS = 120;
const SPLIT_MS = 300;
const FAILSAFE_MS = 2200;

/**
 * Full-viewport sitewide Ninja Slash transition displayed during client-side link transitions.
 * Displays destination page title + twin shinobi executing a diagonal cut reveal in <= 1s.
 * Completely skipped under reduced motion.
 */
export function RouteCurtain({
  projectTitles,
}: {
  projectTitles: Record<string, string>;
}) {
  const pathname = usePathname();
  const [curtain, setCurtain] = useState<{
    visible: boolean;
    label: string;
    phase: SlashPhase;
  }>({
    visible: false,
    label: "",
    phase: "charge",
  });

  const prevPathnameRef = useRef(pathname);
  const shownAtRef = useRef(0);
  const timersRef = useRef<number[]>([]);

  const clearAllTimers = () => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  };

  useEffect(() => {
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

      clearAllTimers();
      shownAtRef.current = performance.now();
      setCurtain({
        visible: true,
        label: resolveRouteTitle(dest.pathname, projectTitles),
        phase: "charge",
      });

      const failsafeId = window.setTimeout(() => {
        setCurtain((prev) => (prev.visible ? { ...prev, visible: false } : prev));
      }, FAILSAFE_MS);
      timersRef.current.push(failsafeId);
    };

    document.addEventListener("click", handleClick, true);
    return () => {
      document.removeEventListener("click", handleClick, true);
      clearAllTimers();
    };
  }, [projectTitles]);

  useEffect(() => {
    if (pathname === prevPathnameRef.current) return;
    prevPathnameRef.current = pathname;

    clearAllTimers();
    const elapsed = performance.now() - shownAtRef.current;
    const chargeHold = Math.max(0, MIN_SHOW_MS - elapsed);

    const slashId = window.setTimeout(() => {
      setCurtain((prev) => (prev.visible ? { ...prev, phase: "slash" } : prev));
    }, chargeHold);

    const splitId = window.setTimeout(() => {
      setCurtain((prev) => (prev.visible ? { ...prev, phase: "split" } : prev));
    }, chargeHold + SLASH_MS);

    const doneId = window.setTimeout(() => {
      setCurtain((prev) => (prev.visible ? { ...prev, visible: false } : prev));
    }, chargeHold + SLASH_MS + SPLIT_MS);

    timersRef.current.push(slashId, splitId, doneId);
  }, [pathname]);

  useEffect(() => {
    window.dispatchEvent(
      new CustomEvent("ja-curtain-track", {
        detail: { active: curtain.visible, phase: curtain.phase },
      })
    );
  }, [curtain.visible, curtain.phase]);

  if (!curtain.visible) return null;

  return (
    <div
      className="fixed inset-0 z-[9998] overflow-hidden select-none route-curtain"
      role="presentation"
      aria-hidden="true"
      data-visible="true"
      style={{
        opacity: 1,
        clipPath: "inset(0)",
        pointerEvents: curtain.phase === "split" ? "none" : "auto",
      }}
    >
      <NinjaSlashStage title={curtain.label} phase={curtain.phase} jpSub="突入" />
    </div>
  );
}
