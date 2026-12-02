"use client";

import {
  Component,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import dynamic from "next/dynamic";
import { usePathname, useRouter } from "next/navigation";
import { Briefcase, Command, Volume2, VolumeX, SunMoon, Zap, ArrowUp } from "lucide-react";
import { THEME_CHANGE_EVENT } from "@/components/coffee-toggle";
import type { AttireTone, SamuraiPose, TimeOfDay } from "@/components/samurai-scene";
import {
  SFX_CHANGE_EVENT,
  isSfxEnabled,
  playClickBlip,
  playOverdrivePowerup,
  playThemeChime,
  setSfxEnabled,
} from "@/lib/ninja-sfx";

class SamuraiErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}

function NinjaStandby() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 flex items-center justify-center bg-transparent"
    >
      <span
        className="jp-accent text-3xl md:text-5xl font-black text-[var(--primary)] opacity-35 select-none drop-shadow-[2px_2px_0_#0A0A0A]"
        style={{ fontFamily: "var(--font-manga-jp)" }}
      >
        忍
      </span>
    </div>
  );
}

const LazySamuraiScene = dynamic(() => import("@/components/samurai-scene"), {
  ssr: false,
  loading: () => <NinjaStandby />,
});

const REACTION_BUBBLES = [
  { sfx: "シュッ!", text: "Ninpo!" },
  { sfx: "ドン!", text: "Let's ship." },
  { sfx: "シャキーン!", text: "Stay sharp." },
  { sfx: "技!", text: "0ms layout shift." },
  { sfx: "爆速!", text: "16.7ms budget." },
  { sfx: "満点!", text: "100 Lighthouse." },
];

const KONAMI_SEQUENCE = [
  "ArrowUp",
  "ArrowUp",
  "ArrowDown",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
  "ArrowLeft",
  "ArrowRight",
  "b",
  "a",
] as const;

// Waypoints sweep cleanly left <-> right across sections on scroll (0..1)
const SCROLL_WAYPOINTS = [
  { t: 0.0, x: 0.86, y: 0.62 },
  { t: 0.18, x: 0.04, y: 0.45 },
  { t: 0.38, x: 0.86, y: 0.36 },
  { t: 0.58, x: 0.05, y: 0.56 },
  { t: 0.78, x: 0.85, y: 0.28 },
  { t: 1.0, x: 0.84, y: 0.62 },
];

const CHECKPOINTS = [0.14, 0.32, 0.5, 0.68, 0.85];

function getLagosTimeOfDay(): TimeOfDay {
  try {
    const hourStr = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Africa/Lagos",
      hour: "numeric",
      hour12: false,
    }).format(new Date());
    const hr = parseInt(hourStr, 10);
    if (hr >= 0 && hr < 5) return "night";
    if (hr >= 5 && hr < 11) return "morning";
    return "day";
  } catch {
    return "day";
  }
}

function interpolatePos(t: number, vw: number, vh: number, mobile: boolean) {
  const boxW = mobile ? 96 : 148;
  const boxH = mobile ? 116 : 176;
  const padX = mobile ? 10 : 20;
  const topSafe = mobile ? 76 : 92;
  const bottomSafe = mobile ? 92 : 108;

  const clampedT = Math.min(1, Math.max(0, t));
  let segStart = SCROLL_WAYPOINTS[0];
  let segEnd = SCROLL_WAYPOINTS[SCROLL_WAYPOINTS.length - 1];
  for (let i = 0; i < SCROLL_WAYPOINTS.length - 1; i++) {
    if (clampedT >= SCROLL_WAYPOINTS[i].t && clampedT <= SCROLL_WAYPOINTS[i + 1].t) {
      segStart = SCROLL_WAYPOINTS[i];
      segEnd = SCROLL_WAYPOINTS[i + 1];
      break;
    }
  }
  const span = Math.max(0.0001, segEnd.t - segStart.t);
  const local = (clampedT - segStart.t) / span;
  const smooth = local * local * (3 - 2 * local);

  const rx = segStart.x + (segEnd.x - segStart.x) * smooth;
  const ry = segStart.y + (segEnd.y - segStart.y) * smooth;

  const usableW = Math.max(0, vw - boxW - padX * 2);
  const usableH = Math.max(0, vh - boxH - topSafe - bottomSafe);

  const x = Math.round(padX + rx * usableW);
  const y = Math.round(topSafe + ry * usableH);
  return { x, y, boxW, boxH, rx };
}

function getCheckpointBand(t: number) {
  let band = 0;
  for (let i = 0; i < CHECKPOINTS.length; i++) {
    if (t >= CHECKPOINTS[i]) band = i + 1;
  }
  return band;
}

function sampleBackdropAttire(cx: number, cy: number): AttireTone {
  const isDarkTheme = document.documentElement.classList.contains("dark");
  if (typeof document.elementsFromPoint !== "function") {
    return isDarkTheme ? "white" : "black";
  }

  const stack = document.elementsFromPoint(cx, cy);
  for (const el of stack) {
    if (el.closest("[data-samurai-hud]")) continue;
    const bg = getComputedStyle(el).backgroundColor;
    const m = bg.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
    if (!m) continue;
    const alpha = m[4] !== undefined ? parseFloat(m[4]) : 1;
    if (alpha <= 0.35) continue;
    const luminance = 0.299 * Number(m[1]) + 0.587 * Number(m[2]) + 0.114 * Number(m[3]);
    return luminance < 128 ? "white" : "black";
  }

  return isDarkTheme ? "white" : "black";
}

function visibleOverlap(el: Element | null, topBound: number, bottomBound: number): number {
  if (!el) return 0;
  const r = el.getBoundingClientRect();
  return Math.max(0, Math.min(r.bottom, bottomBound) - Math.max(r.top, topBound));
}

function detectSectionPose(pathname: string, vh: number): SamuraiPose {
  const topBound = 72;
  const bottomBound = Math.max(topBound + 100, vh - 40);

  if (pathname === "/about") {
    const bioOverlap = visibleOverlap(document.querySelector(".character-card-stage"), topBound, bottomBound);
    const capOverlap = Math.max(
      visibleOverlap(document.querySelector("[data-about-capabilities]"), topBound, bottomBound),
      visibleOverlap(document.querySelector("[data-about-skills]"), topBound, bottomBound)
    );
    const expOverlap = visibleOverlap(document.querySelector("[data-about-experience]"), topBound, bottomBound);
    if (capOverlap > bioOverlap && capOverlap > 120) return "architect";
    if (expOverlap > bioOverlap && expOverlap > 120) return "guard";
    return "meditate";
  }

  if (pathname.startsWith("/projects/")) {
    const heroOverlap = visibleOverlap(document.querySelector(".cs-hero"), topBound, bottomBound);
    const nextOverlap = visibleOverlap(document.querySelector(".next-project-rail"), topBound, bottomBound);
    let maxPanelOverlap = 0;
    document.querySelectorAll("section.manga-panel-labeled").forEach((el) => {
      const ov = visibleOverlap(el, topBound, bottomBound);
      if (ov > maxPanelOverlap) maxPanelOverlap = ov;
    });
    if (maxPanelOverlap > heroOverlap && maxPanelOverlap > nextOverlap && maxPanelOverlap > 140) {
      return "architect";
    }
    return "guard";
  }

  if (pathname === "/archive") {
    const archiveList = document.querySelector("[data-archive-row]")?.closest("ul");
    if (visibleOverlap(archiveList || null, topBound, bottomBound) > 220 && window.scrollY > 100) {
      return "guard";
    }
    return "ready";
  }

  if (pathname === "/contact") {
    const form = document.querySelector("form");
    if (visibleOverlap(form, topBound, bottomBound) > 220 && window.scrollY > 120) {
      return "architect";
    }
    return "ready";
  }

  const heroOverlap = visibleOverlap(document.querySelector(".editorial-hero"), topBound, bottomBound);
  const processOverlap = visibleOverlap(document.querySelector(".process-sequence"), topBound, bottomBound);
  const workOverlap = visibleOverlap(document.getElementById("selected-work"), topBound, bottomBound);

  if (workOverlap > processOverlap && workOverlap > heroOverlap && workOverlap > 120) {
    return "guard";
  }
  if (processOverlap > heroOverlap && processOverlap > 120) {
    return "architect";
  }
  return "ready";
}

export function SamuraiAvatar({ scrollProgress }: { scrollProgress?: number }) {
  const pathname = usePathname();
  const router = useRouter();
  const [sceneReady, setSceneReady] = useState(false);
  const [attireTone, setAttireTone] = useState<AttireTone>("black");
  const [pose, setPose] = useState<SamuraiPose>("ready");
  const [overdrive, setOverdrive] = useState(false);
  const [sfxEnabled, setSfxState] = useState(false);
  const [timeOfDay, setTimeOfDay] = useState<TimeOfDay>("day");
  const [chapterEnd, setChapterEnd] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [dragPos, setDragPos] = useState<{ x: number; y: number } | null>(null);
  const [reaction, setReaction] = useState<{ sfx: string; text: string } | null>(null);
  const [lastReaction, setLastReaction] = useState<"idle" | "flip" | "slash" | "bubble">("idle");
  const [pos, setPos] = useState({ x: 1120, y: 460, boxW: 148, boxH: 176, rx: 0.86 });
  const [reducedMotion, setReducedMotion] = useState(false);

  const bubbleTimerRef = useRef<number | null>(null);
  const lastBandRef = useRef(0);
  const lastXRef = useRef<number | null>(null);
  const lastScrollSampleRef = useRef<{ t: number; at: number } | null>(null);
  const posRef = useRef(pos);
  posRef.current = pos;
  const pathnameRef = useRef(pathname);
  pathnameRef.current = pathname;
  const poseRef = useRef(pose);
  poseRef.current = pose;
  const overdriveRef = useRef(overdrive);
  overdriveRef.current = overdrive;
  const contactGreetedRef = useRef(false);
  const konamiIndexRef = useRef(0);
  const hudMoverRef = useRef<HTMLDivElement>(null);

  // Drag & toss state refs so tap clicks never trigger accidental drag
  const dragOriginRef = useRef<{ startX: number; startY: number; boxX: number; boxY: number } | null>(null);
  const didDragRef = useRef(false);

  const showBubble = useCallback((custom?: { sfx: string; text: string }, duration = 2200) => {
    const pick =
      custom ||
      REACTION_BUBBLES[Math.floor(Math.random() * REACTION_BUBBLES.length)] ||
      REACTION_BUBBLES[0];
    setReaction(pick);
    if (bubbleTimerRef.current !== null) window.clearTimeout(bubbleTimerRef.current);
    bubbleTimerRef.current = window.setTimeout(() => {
      bubbleTimerRef.current = null;
      setReaction(null);
    }, duration);
  }, []);

  const refreshBackdropAndPose = useCallback(
    (p: { x: number; y: number; boxW: number; boxH: number }) => {
      const cx = Math.min(window.innerWidth - 2, Math.max(2, p.x + p.boxW * 0.5));
      const cy = Math.min(window.innerHeight - 2, Math.max(2, p.y + p.boxH * 0.5));
      setAttireTone(sampleBackdropAttire(cx, cy));
      const nextPose = detectSectionPose(pathnameRef.current, window.innerHeight);
      if (nextPose !== poseRef.current) {
        poseRef.current = nextPose;
        setPose(nextPose);
        window.dispatchEvent(new CustomEvent("ja-ninja-smoke"));
      }
    },
    []
  );

  useEffect(() => {
    const rm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setReducedMotion(rm);
    setSfxState(isSfxEnabled());
    setTimeOfDay(getLagosTimeOfDay());

    let contrastTimer: number | null = null;
    const updateLayout = (fireCheckpoints: boolean) => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const mobile = vw < 768;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - vh);
      const t =
        typeof scrollProgress === "number"
          ? scrollProgress
          : Math.min(1, Math.max(0, window.scrollY / maxScroll));

      // Detect chapter reading completion near footer on case studies
      setChapterEnd(pathnameRef.current.startsWith("/projects/") && t > 0.82);

      // Compute scroll speed for Mach-Dash Naruto run
      const now = performance.now();
      let isMach = false;
      const prevSample = lastScrollSampleRef.current;
      if (prevSample && now - prevSample.at < 180) {
        const speed = Math.abs(t - prevSample.t) / Math.max(16, now - prevSample.at) * 1000;
        if (speed > 1.35) isMach = true;
      }
      lastScrollSampleRef.current = { t, at: now };

      const next = interpolatePos(t, vw, vh, mobile);
      if (lastXRef.current !== null && !rm) {
        const dx = next.x - lastXRef.current;
        if (Math.abs(dx) > 4) {
          window.dispatchEvent(
            new CustomEvent("ja-ninja-dash", { detail: { dir: dx > 0 ? 1 : -1, mach: isMach } })
          );
        }
      }
      lastXRef.current = next.x;
      setPos(next);
      refreshBackdropAndPose(next);

      if (contrastTimer !== null) window.clearTimeout(contrastTimer);
      contrastTimer = window.setTimeout(() => {
        contrastTimer = null;
        refreshBackdropAndPose(next);
      }, 300);

      if (fireCheckpoints && !rm) {
        const band = getCheckpointBand(t);
        if (band !== lastBandRef.current) {
          lastBandRef.current = band;
          if (band % 2 === 0 || band === 5) {
            window.dispatchEvent(new CustomEvent("ja-ninja-flip"));
          }
          if (band >= 2) {
            window.dispatchEvent(new CustomEvent("ja-slash-trigger"));
          }
        }
      }
    };

    updateLayout(false);

    const onScroll = () => updateLayout(true);
    const onResize = () => updateLayout(false);
    const onThemeSync = (e: Event) => {
      refreshBackdropAndPose(posRef.current);
      const nextDark = (e as CustomEvent<boolean>).detail;
      if (typeof nextDark === "boolean") {
        playThemeChime(nextDark);
      }
    };
    const onSfxSync = (e: Event) => {
      const enabled = (e as CustomEvent<boolean>).detail;
      setSfxState(typeof enabled === "boolean" ? enabled : isSfxEnabled());
    };
    const onHoverSlash = (e: Event) => {
      const label = (e as CustomEvent<{ label?: string }>).detail?.label || "Preview slice";
      showBubble({ sfx: "シュッ!", text: label }, 1050);
    };
    const onParried = () => {
      showBubble({ sfx: "ガキン!", text: "PARRY!" }, 1350);
    };
    const onContactFocus = () => {
      if (poseRef.current !== "architect") {
        poseRef.current = "architect";
        setPose("architect");
      }
      if (!contactGreetedRef.current) {
        contactGreetedRef.current = true;
        showBubble({ sfx: "筆!", text: "Listening." }, 1500);
      }
    };
    const onContactCelebrate = () => {
      showBubble({ sfx: "祝!", text: "Sent!" }, 2400);
    };
    const onOverdriveEvent = (e: Event) => {
      const detail = (e as CustomEvent<{ active?: boolean }>).detail;
      const next = typeof detail?.active === "boolean" ? detail.active : !overdriveRef.current;
      setOverdrive(next);
      if (next) {
        playOverdrivePowerup();
        window.dispatchEvent(new CustomEvent("ja-ninja-flip"));
        window.dispatchEvent(new CustomEvent("ja-slash-trigger"));
        showBubble({ sfx: "覚醒!", text: "BOSS MODE" }, 2400);
      } else {
        showBubble({ sfx: "休!", text: "Standby." }, 1400);
      }
    };

    const onKonamiKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName?.toLowerCase();
      if (tag === "input" || tag === "textarea" || (e.target as HTMLElement | null)?.isContentEditable) {
        return;
      }
      if (e.key === "Escape" && menuOpen) {
        setMenuOpen(false);
        return;
      }

      const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      const expected = KONAMI_SEQUENCE[konamiIndexRef.current];
      if (key === expected) {
        konamiIndexRef.current += 1;
        if (konamiIndexRef.current === KONAMI_SEQUENCE.length) {
          konamiIndexRef.current = 0;
          window.dispatchEvent(
            new CustomEvent("ja-ninja-overdrive", { detail: { active: !overdriveRef.current } })
          );
        }
      } else {
        konamiIndexRef.current = key === KONAMI_SEQUENCE[0] ? 1 : 0;
      }
    };

    const classObserver = new MutationObserver(() => {
      refreshBackdropAndPose(posRef.current);
    });
    classObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    window.addEventListener(THEME_CHANGE_EVENT, onThemeSync);
    window.addEventListener(SFX_CHANGE_EVENT, onSfxSync);
    window.addEventListener("ja-hover-slash", onHoverSlash);
    window.addEventListener("ja-ninja-parried", onParried);
    window.addEventListener("ja-contact-focus", onContactFocus);
    window.addEventListener("ja-contact-celebrate", onContactCelebrate);
    window.addEventListener("ja-ninja-overdrive", onOverdriveEvent);
    window.addEventListener("keydown", onKonamiKey);

    // Sitewide delegated hover slash for Archive rows, Next Project rail, and Manga CTAs
    let lastSiteHoverEl: Element | null = null;
    let lastSiteHoverAt = 0;
    const onSitePointerOver = (e: PointerEvent) => {
      if (e.pointerType === "touch" || window.innerWidth < 768) return;
      const el = (e.target as Element | null)?.closest(
        "a.manga-button, a.manga-button-secondary, a.lp-card-cta, [data-archive-row], .next-project-rail"
      );
      if (!el) {
        lastSiteHoverEl = null;
        return;
      }
      if (el === lastSiteHoverEl) return;
      const now = performance.now();
      if (now - lastSiteHoverAt < 420) return;
      lastSiteHoverEl = el;
      lastSiteHoverAt = now;
      const label = el.hasAttribute("data-archive-row")
        ? "Archive slice"
        : el.classList.contains("next-project-rail")
          ? "Next chapter"
          : "Let's go!";
      window.dispatchEvent(new CustomEvent("ja-hover-slash", { detail: { label } }));
    };
    document.addEventListener("pointerover", onSitePointerOver, { passive: true });

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      window.removeEventListener(THEME_CHANGE_EVENT, onThemeSync);
      window.removeEventListener(SFX_CHANGE_EVENT, onSfxSync);
      window.removeEventListener("ja-hover-slash", onHoverSlash);
      window.removeEventListener("ja-ninja-parried", onParried);
      window.removeEventListener("ja-contact-focus", onContactFocus);
      window.removeEventListener("ja-contact-celebrate", onContactCelebrate);
      window.removeEventListener("ja-ninja-overdrive", onOverdriveEvent);
      window.removeEventListener("keydown", onKonamiKey);
      document.removeEventListener("pointerover", onSitePointerOver);
      classObserver.disconnect();
      if (contrastTimer !== null) window.clearTimeout(contrastTimer);
    };
  }, [scrollProgress, refreshBackdropAndPose, showBubble, menuOpen]);

  // Grab, drag & toss window listeners when active
  const handleScenePointerDown = useCallback((e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    didDragRef.current = false;
    dragOriginRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      boxX: posRef.current.x,
      boxY: posRef.current.y,
    };
  }, []);

  useEffect(() => {
    const onWindowPointerMove = (e: PointerEvent) => {
      const origin = dragOriginRef.current;
      if (!origin) return;
      const dx = e.clientX - origin.startX;
      const dy = e.clientY - origin.startY;
      if (!didDragRef.current && Math.hypot(dx, dy) > 8) {
        didDragRef.current = true;
        setDragging(true);
        setMenuOpen(false);
      }
      if (didDragRef.current) {
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        const { boxW, boxH } = posRef.current;
        const nextX = Math.max(8, Math.min(vw - boxW - 8, Math.round(origin.boxX + dx)));
        const nextY = Math.max(72, Math.min(vh - boxH - 80, Math.round(origin.boxY + dy)));
        setDragPos({ x: nextX, y: nextY });
      }
    };

    const onWindowPointerUp = () => {
      if (!dragOriginRef.current) return;
      dragOriginRef.current = null;
      if (didDragRef.current) {
        setDragging(false);
        setDragPos(null);
        window.dispatchEvent(new CustomEvent("ja-ninja-smoke"));
        showBubble({ sfx: "ポイッ!", text: "Wheee!" }, 1400);
        // Reset flag cleanly after click event cycle
        window.setTimeout(() => {
          didDragRef.current = false;
        }, 50);
      }
    };

    window.addEventListener("pointermove", onWindowPointerMove, { passive: true });
    window.addEventListener("pointerup", onWindowPointerUp);
    window.addEventListener("pointercancel", onWindowPointerUp);
    return () => {
      window.removeEventListener("pointermove", onWindowPointerMove);
      window.removeEventListener("pointerup", onWindowPointerUp);
      window.removeEventListener("pointercancel", onWindowPointerUp);
    };
  }, [showBubble]);

  // Close radial menu on outside click
  useEffect(() => {
    if (!menuOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node | null;
      if (hudMoverRef.current && target && !hudMoverRef.current.contains(target)) {
        setMenuOpen(false);
      }
    };
    window.addEventListener("pointerdown", onPointerDown);
    return () => window.removeEventListener("pointerdown", onPointerDown);
  }, [menuOpen]);

  // Re-sample contrast, pose, scroll checkpoint bands, and smoke puff on route transitions
  const firstRouteRef = useRef(true);
  useEffect(() => {
    setMenuOpen(false);
    setChapterEnd(false);
    lastBandRef.current = 0;
    lastXRef.current = null;
    contactGreetedRef.current = false;
    if (!firstRouteRef.current) {
      window.dispatchEvent(new CustomEvent("ja-ninja-smoke"));
    }
    firstRouteRef.current = false;
    const id = window.setTimeout(() => {
      refreshBackdropAndPose(posRef.current);
    }, 120);
    return () => window.clearTimeout(id);
  }, [pathname, refreshBackdropAndPose]);

  // Defer WebGL mount until after initial paint / idle
  useEffect(() => {
    let cancelled = false;
    let timeoutId: number | null = null;
    let idleId: number | null = null;

    const enable = () => {
      if (cancelled) return;
      try {
        const probe = document.createElement("canvas");
        const hasWebGl = Boolean(probe.getContext("webgl2") || probe.getContext("webgl"));
        if (hasWebGl) setSceneReady(true);
      } catch {
        // Keep lightweight standby badge if WebGL is unavailable
      }
    };

    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    if (typeof win.requestIdleCallback === "function") {
      idleId = win.requestIdleCallback(enable, { timeout: 650 });
    } else {
      timeoutId = window.setTimeout(enable, 450);
    }

    return () => {
      cancelled = true;
      if (idleId !== null && typeof win.cancelIdleCallback === "function") {
        win.cancelIdleCallback(idleId);
      }
      if (timeoutId !== null) window.clearTimeout(timeoutId);
      if (bubbleTimerRef.current !== null) window.clearTimeout(bubbleTimerRef.current);
    };
  }, []);

  const handleNinjaClick = () => {
    if (didDragRef.current) return;
    setMenuOpen((prev) => !prev);
    const roll = Math.random();
    if (roll < 0.34) {
      setLastReaction("flip");
      window.dispatchEvent(new CustomEvent("ja-ninja-flip"));
      return;
    }
    if (roll < 0.67) {
      setLastReaction("slash");
      window.dispatchEvent(new CustomEvent("ja-slash-trigger"));
      return;
    }
    setLastReaction("bubble");
    window.dispatchEvent(new CustomEvent("ja-ninja-flip"));
    showBubble();
  };

  const handleJumpWork = () => {
    playClickBlip();
    setMenuOpen(false);
    const workEl = document.getElementById("selected-work");
    if (workEl) {
      workEl.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth" });
    } else {
      router.push("/#selected-work");
    }
  };

  const handleOpenPalette = () => {
    playClickBlip();
    setMenuOpen(false);
    window.dispatchEvent(new CustomEvent("ja-open-palette"));
  };

  const handleToggleTheme = () => {
    playClickBlip();
    setMenuOpen(false);
    const isCurrentlyDark = document.documentElement.classList.contains("dark");
    const nextDark = !isCurrentlyDark;
    if (nextDark) {
      document.documentElement.classList.add("dark");
      document.documentElement.style.colorScheme = "dark";
    } else {
      document.documentElement.classList.remove("dark");
      document.documentElement.style.colorScheme = "light";
    }
    try {
      window.localStorage.setItem("theme", nextDark ? "dark" : "light");
    } catch {
      // Ignore storage access errors
    }
    window.dispatchEvent(new CustomEvent(THEME_CHANGE_EVENT, { detail: nextDark }));
  };

  const handleToggleSfx = () => {
    const next = !sfxEnabled;
    setSfxEnabled(next);
    setSfxState(next);
    showBubble({ sfx: next ? "音ON!" : "消音", text: next ? "SFX Active" : "SFX Muted" }, 1400);
  };

  const handleToggleOverdrive = () => {
    setMenuOpen(false);
    window.dispatchEvent(
      new CustomEvent("ja-ninja-overdrive", { detail: { active: !overdrive } })
    );
  };

  const handleScrollTop = () => {
    playClickBlip();
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
  };

  const renderX = dragPos ? dragPos.x : pos.x;
  const renderY = dragPos ? dragPos.y : pos.y;
  const onLeftSide = dragPos ? dragPos.x < window.innerWidth * 0.45 : pos.rx < 0.45;
  const quickActions = [
    { id: "work", label: "Work", icon: Briefcase, onClick: handleJumpWork, offset: 0 },
    { id: "palette", label: "Ctrl+K", icon: Command, onClick: handleOpenPalette, offset: 14 },
    { id: "theme", label: "Theme", icon: SunMoon, onClick: handleToggleTheme, offset: 20 },
    {
      id: "sfx",
      label: sfxEnabled ? "SFX On" : "SFX Off",
      icon: sfxEnabled ? Volume2 : VolumeX,
      onClick: handleToggleSfx,
      offset: 20,
    },
    {
      id: "overdrive",
      label: overdrive ? "Chill" : "Boss Mode",
      icon: Zap,
      onClick: handleToggleOverdrive,
      offset: 14,
    },
    { id: "top", label: "Top", icon: ArrowUp, onClick: handleScrollTop, offset: 0 },
  ];

  return (
    <div
      data-samurai-hud="true"
      data-samurai-attire={attireTone}
      data-samurai-pose={pose}
      data-samurai-overdrive={overdrive ? "true" : "false"}
      data-samurai-sfx={sfxEnabled ? "on" : "off"}
      data-samurai-time={timeOfDay}
      data-samurai-chapter-end={chapterEnd ? "true" : "false"}
      data-samurai-last-reaction={lastReaction}
      className="samurai-hud-dock pointer-events-none fixed inset-0 z-[45] overflow-hidden bg-transparent"
    >
      <div
        ref={hudMoverRef}
        data-samurai-mover="true"
        className="pointer-events-none absolute top-0 left-0 bg-transparent"
        style={{
          width: `${pos.boxW}px`,
          height: `${pos.boxH}px`,
          transform: `translate3d(${renderX}px, ${renderY}px, 0)`,
          transition:
            reducedMotion || dragging
              ? "none"
              : "transform 280ms cubic-bezier(0.22, 1, 0.36, 1)",
        }}
      >
        {/* Decorative Canvas & Speech Bubble remain strictly aria-hidden="true" */}
        <div aria-hidden="true" className="pointer-events-none relative w-full h-full">
          {overdrive && !reaction && (
            <div
              data-samurai-overdrive-badge="true"
              className={`pointer-events-none absolute -top-7 z-20 whitespace-nowrap bg-[#9A3221] text-[#FAFAF8] border-2 border-[#0A0A0A] shadow-[3px_3px_0_#0A0A0A] px-2 py-0.5 text-[10px] font-black uppercase tracking-[0.1em] ${
                onLeftSide ? "left-0" : "right-0"
              }`}
              style={{ fontFamily: "var(--font-mono)" }}
            >
              超覚醒 OVERDRIVE
            </div>
          )}

          {chapterEnd && !overdrive && !reaction && (
            <div
              data-samurai-chapter-badge="true"
              className={`pointer-events-none absolute -top-6 z-20 whitespace-nowrap bg-[#0A0A0A] text-[#FAFAF8] border-2 border-[#FAFAF8] shadow-[3px_3px_0_#9A3221] px-2 py-0.5 text-[10px] font-black uppercase tracking-[0.1em] ${
                onLeftSide ? "left-0" : "right-0"
              }`}
              style={{ fontFamily: "var(--font-mono)" }}
            >
              終 CHAPTER END
            </div>
          )}

          {reaction && (
            <div
              data-samurai-speech-bubble="true"
              className={`pointer-events-none absolute -top-11 z-30 whitespace-nowrap bg-[var(--card)] text-[var(--foreground)] border-[3px] border-[var(--border)] shadow-[4px_4px_0_var(--border)] px-2.5 py-1 ${
                onLeftSide ? "left-0" : "right-0"
              }`}
            >
              <span
                className="jp-accent mr-1.5 text-xs font-black text-[var(--primary)]"
                style={{ fontFamily: "var(--font-manga-jp)" }}
              >
                {reaction.sfx}
              </span>
              <span
                className="text-[11px] font-bold uppercase tracking-[0.06em]"
                style={{ fontFamily: "var(--font-sans)" }}
              >
                {reaction.text}
              </span>
              <span
                aria-hidden="true"
                className={`absolute -bottom-2 w-2.5 h-2.5 bg-[var(--card)] border-r-[3px] border-b-[3px] border-[var(--border)] rotate-45 ${
                  onLeftSide ? "left-6" : "right-6"
                }`}
              />
            </div>
          )}

          {sceneReady ? (
            <SamuraiErrorBoundary fallback={<NinjaStandby />}>
              <Suspense fallback={<NinjaStandby />}>
                <LazySamuraiScene
                  scrollProgress={scrollProgress}
                  attireTone={attireTone}
                  pose={pose}
                  overdrive={overdrive}
                  timeOfDay={timeOfDay}
                  dragging={dragging}
                  onDragStart={handleScenePointerDown}
                  onSamuraiClick={handleNinjaClick}
                />
              </Suspense>
            </SamuraiErrorBoundary>
          ) : (
            <NinjaStandby />
          )}
        </div>

        {/* Diegetic Radial Manga Quick-Action Menu (accessible outside aria-hidden) */}
        {menuOpen && (
          <div
            role="region"
            aria-label="Ninja quick actions"
            data-samurai-quick-menu="true"
            className={`pointer-events-auto absolute top-1/2 -translate-y-1/2 z-40 flex flex-col gap-1.5 ${
              onLeftSide
                ? "left-[calc(100%+8px)] items-start"
                : "right-[calc(100%+8px)] items-end"
            }`}
          >
            {quickActions.map((act) => {
              const Icon = act.icon;
              const shiftX = onLeftSide ? act.offset : -act.offset;
              const isOverdriveItem = act.id === "overdrive" && overdrive;
              return (
                <button
                  key={act.id}
                  type="button"
                  onClick={act.onClick}
                  style={{
                    transform: `translateX(${shiftX}px)`,
                    fontFamily: "var(--font-mono)",
                  }}
                  className={`inline-flex items-center gap-1.5 whitespace-nowrap px-2.5 py-1.5 min-h-[30px] text-[11px] font-bold uppercase tracking-[0.08em] border-2 border-[#FAFAF8] shadow-[3px_3px_0_#9A3221] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#E06B56] ${
                    isOverdriveItem
                      ? "bg-[#9A3221] text-[#FAFAF8] hover:bg-[#0A0A0A]"
                      : "bg-[#0A0A0A] text-[#FAFAF8] hover:bg-[#9A3221]"
                  }`}
                >
                  <Icon size={12} aria-hidden="true" />
                  <span>{act.label}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
