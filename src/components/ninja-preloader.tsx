"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { NinjaSlashStage, type SlashPhase } from "@/components/ninja-slash-stage";
import { resolveRouteTitle } from "@/lib/route-label";

export function NinjaPreloader({
  projectTitles = {},
}: {
  projectTitles?: Record<string, string>;
}) {
  const pathname = usePathname();
  const [phase, setPhase] = useState<"idle" | SlashPhase | "done">("idle");
  const pageTitle = resolveRouteTitle(pathname, projectTitles);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) {
      delete document.documentElement.dataset.preloaderLock;
      setPhase("done");
      return;
    }

    document.documentElement.dataset.preloaderLock = "1";
    setPhase("charge");

    const slashTimer = window.setTimeout(() => {
      setPhase("slash");
    }, 320);

    const splitTimer = window.setTimeout(() => {
      setPhase("split");
    }, 520);

    const doneTimer = window.setTimeout(() => {
      delete document.documentElement.dataset.preloaderLock;
      setPhase("done");
    }, 880);

    return () => {
      window.clearTimeout(slashTimer);
      window.clearTimeout(splitTimer);
      window.clearTimeout(doneTimer);
      delete document.documentElement.dataset.preloaderLock;
    };
  }, []);

  if (phase === "idle" || phase === "done") {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      data-preloader-phase={phase}
      style={{ clipPath: "inset(0)" }}
      className={`fixed inset-0 z-[9999] overflow-hidden select-none ${
        phase === "split" ? "pointer-events-none" : "pointer-events-auto"
      }`}
    >
      <NinjaSlashStage title={pageTitle} phase={phase} jpSub="参上" />
    </div>
  );
}
