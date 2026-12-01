"use client";

import { useEffect, useRef, useState } from "react";
import type { Mesh, OGLRenderingContext, Program, Renderer, Texture, Triangle } from "ogl";
import { THEME_CHANGE_EVENT } from "@/components/coffee-toggle";
import { easings } from "@/motion/tokens";

const PANEL_FALLBACK_HEIGHT = 240;
const TOP_CLAMP = 88;
const BOTTOM_CLAMP = 24;
const LERP_TAU_SEC = 0.14;
const MAX_TEXTURE_DIM = 1024;
const MAX_DPR = 1.5;
const OPEN_DURATION_MS = 600;
const CLOSE_DURATION_MS = 400;
const MOUSE_IDLE_PAUSE_MS = 100;

interface CachedTexture {
  texture: Texture;
  width: number;
  height: number;
}

function detectWebGLSupport(): boolean {
  try {
    const testCanvas = document.createElement("canvas");
    const gl =
      testCanvas.getContext("webgl2", { powerPreference: "low-power" }) ||
      testCanvas.getContext("webgl", { powerPreference: "low-power" });
    if (!gl) return false;
    return typeof gl.getParameter === "function";
  } catch {
    return false;
  }
}

function sampleBezierComponent(t: number, p1: number, p2: number): number {
  const u = 1 - t;
  return 3 * u * u * t * p1 + 3 * u * t * t * p2 + t * t * t;
}

function easeEditorialProgress(x: number): number {
  const clamped = Math.max(0, Math.min(1, x));
  if (clamped === 0 || clamped === 1) return clamped;

  const [x1, y1, x2, y2] = easings.editorial;
  let lo = 0;
  let hi = 1;
  let s = clamped;
  for (let i = 0; i < 8; i++) {
    s = (lo + hi) * 0.5;
    const est = sampleBezierComponent(s, x1, x2);
    if (est < clamped) lo = s;
    else hi = s;
  }
  return sampleBezierComponent(s, y1, y2);
}

function readPaperToneVec3(): [number, number, number] {
  const isDark = document.documentElement.classList.contains("dark");
  const raw = getComputedStyle(document.documentElement)
    .getPropertyValue("--background")
    .trim();

  if (raw.startsWith("#")) {
    const hex = raw.slice(1);
    const full =
      hex.length === 3
        ? hex
            .split("")
            .map((ch) => ch + ch)
            .join("")
        : hex;
    if (full.length === 6) {
      const n = parseInt(full, 16);
      if (!Number.isNaN(n)) {
        return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
      }
    }
  }

  const rgbMatch = raw.match(/rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/i);
  if (rgbMatch) {
    return [
      Number(rgbMatch[1]) / 255,
      Number(rgbMatch[2]) / 255,
      Number(rgbMatch[3]) / 255,
    ];
  }

  return isDark ? [10 / 255, 10 / 255, 10 / 255] : [250 / 255, 250 / 255, 248 / 255];
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

async function loadCappedImageSource(
  src: string,
  signal: AbortSignal
): Promise<{ source: HTMLCanvasElement; width: number; height: number }> {
  const resp = await fetch(src, { signal });
  if (!resp.ok) {
    throw new Error(`Preview image fetch failed (${resp.status}) for ${src}`);
  }
  const blob = await resp.blob();
  if (signal.aborted) {
    throw new DOMException("Aborted", "AbortError");
  }

  const bitmap = await createImageBitmap(blob);
  try {
    if (signal.aborted) {
      throw new DOMException("Aborted", "AbortError");
    }
    const natW = bitmap.width || 800;
    const natH = bitmap.height || 500;
    const scale =
      natW > MAX_TEXTURE_DIM || natH > MAX_TEXTURE_DIM
        ? MAX_TEXTURE_DIM / Math.max(natW, natH)
        : 1;
    const targetW = Math.max(1, Math.round(natW * scale));
    const targetH = Math.max(1, Math.round(natH * scale));

    if (scale === 1) {
      // Fall through to unified offscreen canvas copy below so OGL flipY matches all sizes consistently
    }

    const offscreen = document.createElement("canvas");
    offscreen.width = targetW;
    offscreen.height = targetH;
    const ctx2d = offscreen.getContext("2d");
    if (!ctx2d) {
      throw new Error(`Failed to create 2D canvas context for ${src}`);
    }
    ctx2d.drawImage(bitmap, 0, 0, targetW, targetH);
    bitmap.close();
    return { source: offscreen, width: targetW, height: targetH };
  } catch (err) {
    bitmap.close();
    throw err;
  }
}

/**
 * Single desktop-only right-side hover preview panel for STAGE project cards.
 * Uses OGL ink-press WebGL shader when supported, falling back seamlessly to Item 6's
 * CSS clip-path <img> path on WebGL absence, initialization failure, or context loss.
 */
export function ProjectHoverPreview() {
  const [canMountPanel, setCanMountPanel] = useState(false);
  const [useGL, setUseGL] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const fineHover =
      typeof window !== "undefined" &&
      window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
      window.innerWidth >= 768;

    if (!fineHover) {
      setCanMountPanel(false);
      return;
    }

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      setUseGL(false);
      setCanMountPanel(true);
      return;
    }

    setUseGL(detectWebGLSupport());
    setCanMountPanel(true);
  }, []);

  useEffect(() => {
    if (!canMountPanel) return;

    const panelEl = panelRef.current;
    const containers = Array.from(
      document.querySelectorAll<HTMLElement>("[data-stage-grid], [data-index-rows]")
    );
    if (!panelEl || containers.length === 0) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      panelEl.style.opacity = "0";
      panelEl.style.pointerEvents = "none";
      return;
    }

    let isOpen = false;
    let currentSrc = "";
    let currentY = 0;
    let targetY = 0;
    let lerpRafId: number | null = null;
    let lastLerpTime = 0;
    let activeCardEl: HTMLElement | null = null;
    let lastHoverSlashAt = 0;

    const emitHoverSlash = (src: string) => {
      const now = performance.now();
      if (now - lastHoverSlashAt < 240) return;
      lastHoverSlashAt = now;
      window.dispatchEvent(new CustomEvent("ja-hover-slash", { detail: { src } }));
    };

    const stopLerp = () => {
      if (lerpRafId !== null) {
        cancelAnimationFrame(lerpRafId);
        lerpRafId = null;
      }
      lastLerpTime = 0;
    };

    const startLerp = () => {
      if (lerpRafId !== null) return;
      lastLerpTime = performance.now();
      const tick = (now: number) => {
        const dt = Math.min(0.05, Math.max(0.001, (now - lastLerpTime) / 1000));
        lastLerpTime = now;
        const alpha = 1 - Math.exp(-dt / LERP_TAU_SEC);
        currentY += (targetY - currentY) * alpha;

        if (Math.abs(targetY - currentY) < 0.5) {
          currentY = targetY;
          panelEl.style.transform = `translate3d(0, ${currentY.toFixed(2)}px, 0)`;
          lerpRafId = null;
          return;
        }

        panelEl.style.transform = `translate3d(0, ${currentY.toFixed(2)}px, 0)`;
        lerpRafId = requestAnimationFrame(tick);
      };
      lerpRafId = requestAnimationFrame(tick);
    };

    const computeClampedY = (card: HTMLElement) => {
      const cardRect = card.getBoundingClientRect();
      const panelH = panelEl.offsetHeight || PANEL_FALLBACK_HEIGHT;
      const maxTop = Math.max(TOP_CLAMP, window.innerHeight - panelH - BOTTOM_CLAMP);
      return Math.max(
        TOP_CLAMP,
        Math.min(maxTop, cardRect.top + cardRect.height / 2 - panelH / 2)
      );
    };

    const resolveHoverTarget = (
      e: PointerEvent
    ): { target: HTMLElement; previewSrc: string } | null => {
      if (e.pointerType === "touch" || window.innerWidth < 768) return null;
      const el = e.target as Element | null;
      const container = containers.find((c) => c.contains(el));
      if (!container || container.closest("[hidden]")) return null;

      const target = el?.closest<HTMLElement>(".lp-card, [data-index-row]");
      if (!target || !container.contains(target)) return null;

      const previewSrc =
        target.dataset.preview ??
        target.querySelector<HTMLElement>("[data-preview]")?.dataset.preview;
      if (!previewSrc) return null;
      return { target, previewSrc };
    };

    const observedPanels = Array.from(
      new Set(
        containers
          .map((c) => c.closest<HTMLElement>(".project-view-panel"))
          .filter((p): p is HTMLElement => p !== null)
      )
    );

    // =========================================================
    // Branch B (Mandatory Fallback): Item 6 CSS clip-path <img>
    // =========================================================
    if (!useGL) {
      const imgEl = imgRef.current;
      if (!imgEl) return;

      let openRafId: number | null = null;

      const onPointerOver = (e: PointerEvent) => {
        const hit = resolveHoverTarget(e);
        if (!hit) return;
        const { target, previewSrc } = hit;

        const clampedY = computeClampedY(target);

        if (!isOpen) {
          isOpen = true;
          currentY = clampedY;
          targetY = clampedY;
          panelEl.style.transform = `translate3d(0, ${clampedY.toFixed(2)}px, 0)`;
          panelEl.style.backgroundImage = "";

          if (openRafId !== null) {
            cancelAnimationFrame(openRafId);
          }
          imgEl.style.transition = "none";
          imgEl.style.clipPath = "inset(50% 50% 50% 50% round 8px)";
          imgEl.style.transform = "scale(1.08)";
          imgEl.style.opacity = "1";
          imgEl.src = previewSrc;
          currentSrc = previewSrc;
          emitHoverSlash(previewSrc);
          void imgEl.offsetWidth;

          panelEl.style.opacity = "1";
          openRafId = requestAnimationFrame(() => {
            imgEl.style.transition =
              "clip-path 0.75s var(--ease-editorial), transform 0.75s var(--ease-editorial), opacity var(--duration-fast) var(--ease-editorial)";
            imgEl.style.clipPath = "inset(0% 0% 0% 0% round 8px)";
            imgEl.style.transform = "scale(1)";
            openRafId = null;
          });
          return;
        }

        targetY = clampedY;
        startLerp();

        if (previewSrc !== currentSrc) {
          panelEl.style.backgroundImage = currentSrc ? `url("${currentSrc}")` : "";
          imgEl.style.transition = "none";
          imgEl.style.clipPath = "inset(0% 0% 0% 0% round 8px)";
          imgEl.style.transform = "scale(1)";
          imgEl.style.opacity = "0";
          imgEl.src = previewSrc;
          currentSrc = previewSrc;
          emitHoverSlash(previewSrc);
          void imgEl.offsetWidth;
          imgEl.style.transition = "opacity var(--duration-fast) var(--ease-editorial)";
          imgEl.style.opacity = "1";
        }
      };

      const closePanel = () => {
        isOpen = false;
        stopLerp();
        if (openRafId !== null) {
          cancelAnimationFrame(openRafId);
          openRafId = null;
        }
        panelEl.style.opacity = "0";
      };

      const onResize = () => {
        if (window.innerWidth < 768) {
          closePanel();
          setCanMountPanel(false);
        }
      };

      const panelObserver = new MutationObserver(() => {
        if (!containers.some((c) => !c.closest("[hidden]")) || observedPanels.some((p) => p.hasAttribute("hidden"))) {
          closePanel();
          panelEl.style.transition = "none";
          panelEl.style.opacity = "0";
          void panelEl.offsetWidth;
          panelEl.style.transition = "";
        }
      });
      observedPanels.forEach((p) =>
        panelObserver.observe(p, { attributes: true, attributeFilter: ["hidden"] })
      );

      containers.forEach((c) => {
        c.addEventListener("pointerover", onPointerOver);
        c.addEventListener("pointerleave", closePanel);
      });
      window.addEventListener("resize", onResize);

      return () => {
        stopLerp();
        if (openRafId !== null) cancelAnimationFrame(openRafId);
        panelObserver.disconnect();
        containers.forEach((c) => {
          c.removeEventListener("pointerover", onPointerOver);
          c.removeEventListener("pointerleave", closePanel);
        });
        window.removeEventListener("resize", onResize);
      };
    }

    // =========================================================
    // Branch A (Primary): OGL WebGL ink-press shader
    // =========================================================
    const canvasEl = canvasRef.current;
    if (!canvasEl) return;

    let disposed = false;
    interface OglSlice {
      Renderer: typeof Renderer;
      Program: typeof Program;
      Mesh: typeof Mesh;
      Texture: typeof Texture;
      Triangle: typeof Triangle;
      INK_PRESS_VERTEX: string;
      INK_PRESS_FRAGMENT: string;
    }
    let oglPromise: Promise<OglSlice> | null = null;
    interface GLState {
      ogl: OglSlice;
      renderer: Renderer;
      gl: OGLRenderingContext;
      program: Program;
      mesh: Mesh;
      placeholderTex: Texture;
    }
    let glState: GLState | null = null;
    let glInitPromise: Promise<GLState | null> | null = null;

    const textureCache = new Map<string, CachedTexture>();
    let activeAbort: AbortController | null = null;
    let dipTimer: number | null = null;

    let glRafId: number | null = null;
    let progressFrom = 0;
    let progressTo = 0;
    let progressStart = 0;
    let progressDuration = OPEN_DURATION_MS;
    let currentProgress = 0;
    let hasBoundRealTexture = false;
    let isClosing = false;
    let dirty = false;
    let lastMouseMoveAt = 0;

    let dipPhaseStart = 0;
    let dipActive = false;

    const clearDipTimer = () => {
      if (dipTimer !== null) {
        window.clearTimeout(dipTimer);
        dipTimer = null;
      }
    };

    const stopGlLoop = () => {
      if (glRafId !== null) {
        cancelAnimationFrame(glRafId);
        glRafId = null;
      }
    };

    const isPanelInViewport = () => {
      const r = panelEl.getBoundingClientRect();
      return r.bottom > 0 && r.top < window.innerHeight;
    };

    const drawGlFrame = (now: number) => {
      if (!glState || disposed) return;
      const { renderer, program, mesh } = glState;

      if (progressTo !== currentProgress) {
        const rawT =
          progressDuration > 0
            ? Math.min(1, Math.max(0, (now - progressStart) / progressDuration))
            : 1;
        const easedT = easeEditorialProgress(rawT);
        currentProgress = progressFrom + (progressTo - progressFrom) * easedT;
        if (rawT >= 1) {
          currentProgress = progressTo;
        }
      }

      let renderedProgress = currentProgress;
      if (dipActive) {
        const dipT = Math.min(1, (now - dipPhaseStart) / 200);
        // Subtle 1 -> 0.35 -> 1 trying pulse if an uncached texture takes >250ms
        renderedProgress = Math.min(renderedProgress, 1 - 0.65 * Math.sin(dipT * Math.PI));
        if (dipT >= 1) {
          dipActive = false;
          renderedProgress = currentProgress;
        }
      }

      program.uniforms.uProgress.value = renderedProgress;
      program.uniforms.uTime.value = now / 1000;
      canvasEl.dataset.progress = renderedProgress.toFixed(2);

      renderer.render({ scene: mesh });
      dirty = false;

      if (isClosing && currentProgress <= 0.001) {
        isClosing = false;
        isOpen = false;
        currentProgress = 0;
        panelEl.style.opacity = "0";
        canvasEl.dataset.progress = "0.00";
        stopGlLoop();
        return;
      }
    };

    const startGlLoop = () => {
      if (disposed || document.hidden || !isOpen || !glState) return;
      if (glRafId !== null) return;

      const tick = (now: number) => {
        glRafId = null;
        if (disposed || document.hidden || !isOpen || !glState) return;
        if (!isPanelInViewport()) return;

        drawGlFrame(now);

        const animating = Math.abs(progressTo - currentProgress) > 0.001 || dipActive || isClosing;
        const recentlyMoved = now - lastMouseMoveAt <= MOUSE_IDLE_PAUSE_MS;

        if (isOpen && (animating || recentlyMoved || dirty)) {
          glRafId = requestAnimationFrame(tick);
        }
      };

      glRafId = requestAnimationFrame(tick);
    };

    const startProgress = (to: number, durationMs: number) => {
      progressFrom = currentProgress;
      progressTo = to;
      progressStart = performance.now();
      progressDuration = durationMs;
      dirty = true;
      startGlLoop();
    };

    const loadOgl = (): Promise<OglSlice> => {
      if (!oglPromise) {
        oglPromise = Promise.all([
          import("ogl/src/core/Renderer.js"),
          import("ogl/src/core/Program.js"),
          import("ogl/src/core/Mesh.js"),
          import("ogl/src/core/Texture.js"),
          import("ogl/src/extras/Triangle.js"),
          import("@/components/shaders/ink-press"),
        ]).then(([r, p, m, t, tr, shaders]) => ({
          Renderer: r.Renderer,
          Program: p.Program,
          Mesh: m.Mesh,
          Texture: t.Texture,
          Triangle: tr.Triangle,
          INK_PRESS_VERTEX: shaders.INK_PRESS_VERTEX,
          INK_PRESS_FRAGMENT: shaders.INK_PRESS_FRAGMENT,
        }));
      }
      return oglPromise;
    };

    const ensureGlReady = async () => {
      if (glState) return glState;
      if (glInitPromise) return glInitPromise;

      glInitPromise = (async () => {
        try {
          const ogl = await loadOgl();
          if (disposed) return null;

          const width = Math.max(1, panelEl.clientWidth || 360);
          const height = Math.max(1, panelEl.clientHeight || PANEL_FALLBACK_HEIGHT);
          const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);

          const renderer = new ogl.Renderer({
            canvas: canvasEl,
            width,
            height,
            dpr,
            alpha: true,
            depth: false,
            stencil: false,
            antialias: false,
            premultipliedAlpha: false,
            preserveDrawingBuffer: true,
            powerPreference: "low-power",
          });

          const gl = renderer.gl;
          const placeholderTex = new ogl.Texture(gl, {
            image: new Uint8Array([15, 15, 14, 255]),
            width: 1,
            height: 1,
            generateMipmaps: false,
          });

          const program = new ogl.Program(gl, {
            vertex: ogl.INK_PRESS_VERTEX,
            fragment: ogl.INK_PRESS_FRAGMENT,
            transparent: true,
            depthTest: false,
            depthWrite: false,
            uniforms: {
              uTexture: { value: placeholderTex },
              uResolution: { value: [width * dpr, height * dpr] },
              uTextureSize: { value: [800, 500] },
              uMouse: { value: [0.5, 0.5] },
              uProgress: { value: 0 },
              uTime: { value: performance.now() / 1000 },
              uPaperTone: { value: readPaperToneVec3() },
            },
          });

          const geometry = new ogl.Triangle(gl);
          const mesh = new ogl.Mesh(gl, { geometry, program });

          glState = { ogl, renderer, gl, program, mesh, placeholderTex };
          return glState;
        } catch (err) {
          console.warn("ProjectHoverPreview WebGL init failed; falling back to CSS preview.", err);
          if (!disposed) setUseGL(false);
          return null;
        }
      })();

      return glInitPromise;
    };

    const activateCardTexture = async (previewSrc: string, openingFresh: boolean) => {
      const state = await ensureGlReady();
      if (!state || disposed || previewSrc !== currentSrc || !isOpen) return;

      const { ogl, gl, program } = state;
      const cached = textureCache.get(previewSrc);
      if (cached) {
        clearDipTimer();
        dipActive = false;
        program.uniforms.uTexture.value = cached.texture;
        program.uniforms.uTextureSize.value = [cached.width, cached.height];
        hasBoundRealTexture = true;
        dirty = true;
        if (openingFresh || currentProgress < 0.05) {
          startProgress(1, OPEN_DURATION_MS);
        } else {
          startProgress(1, Math.max(120, OPEN_DURATION_MS * (1 - currentProgress)));
        }
        return;
      }

      if (activeAbort) {
        activeAbort.abort();
      }
      const ac = new AbortController();
      activeAbort = ac;

      clearDipTimer();
      if (!openingFresh && hasBoundRealTexture) {
        dipTimer = window.setTimeout(() => {
          dipTimer = null;
          if (!ac.signal.aborted && previewSrc === currentSrc && isOpen) {
            dipActive = true;
            dipPhaseStart = performance.now();
            dirty = true;
            startGlLoop();
          }
        }, 250);
      }

      try {
        const { source, width, height } = await loadCappedImageSource(previewSrc, ac.signal);
        clearDipTimer();
        dipActive = false;
        if (ac.signal.aborted || disposed) return;

        const tex = new ogl.Texture(gl, {
          image: source,
          generateMipmaps: false,
          minFilter: gl.LINEAR,
          magFilter: gl.LINEAR,
          wrapS: gl.CLAMP_TO_EDGE,
          wrapT: gl.CLAMP_TO_EDGE,
        });
        textureCache.set(previewSrc, { texture: tex, width, height });

        if (previewSrc !== currentSrc || !isOpen) return;

        program.uniforms.uTexture.value = tex;
        program.uniforms.uTextureSize.value = [width, height];
        hasBoundRealTexture = true;
        dirty = true;
        if (openingFresh || !hasBoundRealTexture || currentProgress < 0.05) {
          startProgress(1, OPEN_DURATION_MS);
        } else {
          startProgress(1, Math.max(120, OPEN_DURATION_MS * (1 - currentProgress)));
        }
      } catch (err) {
        clearDipTimer();
        dipActive = false;
        if ((err as Error)?.name !== "AbortError") {
          console.warn("ProjectHoverPreview texture load failed; falling back to CSS preview.", err);
          if (!disposed) setUseGL(false);
        }
      }
    };

    const updateMouseFromEvent = (e: PointerEvent) => {
      if (!glState || !isOpen) return;
      const pr = panelEl.getBoundingClientRect();
      const nearPanel =
        e.clientX >= pr.left - 24 &&
        e.clientX <= pr.right + 24 &&
        e.clientY >= pr.top - 24 &&
        e.clientY <= pr.bottom + 24;

      const refRect = nearPanel ? pr : activeCardEl?.getBoundingClientRect() || pr;
      if (refRect.width > 0 && refRect.height > 0) {
        const u = clamp01((e.clientX - refRect.left) / refRect.width);
        const v = clamp01(1 - (e.clientY - refRect.top) / refRect.height);
        glState.program.uniforms.uMouse.value = [u, v];
      }
      lastMouseMoveAt = performance.now();
      dirty = true;
      startGlLoop();
    };

    const onPointerOver = (e: PointerEvent) => {
      const hit = resolveHoverTarget(e);
      if (!hit) return;
      const { target, previewSrc } = hit;

      activeCardEl = target;
      const clampedY = computeClampedY(target);
      isClosing = false;

      if (!isOpen) {
        isOpen = true;
        currentProgress = 0;
        progressFrom = 0;
        progressTo = 0;
        currentY = clampedY;
        targetY = clampedY;
        panelEl.style.backgroundImage = "";
        panelEl.style.transform = `translate3d(0, ${clampedY.toFixed(2)}px, 0)`;
        panelEl.style.opacity = "1";
        currentSrc = previewSrc;
        emitHoverSlash(previewSrc);
        lastMouseMoveAt = performance.now();
        void activateCardTexture(previewSrc, true);
        return;
      }

      targetY = clampedY;
      startLerp();
      updateMouseFromEvent(e);

      if (previewSrc !== currentSrc) {
        currentSrc = previewSrc;
        emitHoverSlash(previewSrc);
        void activateCardTexture(previewSrc, false);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!isOpen || e.pointerType === "touch") return;
      updateMouseFromEvent(e);
    };

    const closePanel = () => {
      activeCardEl = null;
      clearDipTimer();
      dipActive = false;
      if (activeAbort) {
        activeAbort.abort();
        activeAbort = null;
      }
      if (!isOpen) return;

      if (!glState || !hasBoundRealTexture) {
        isOpen = false;
        currentProgress = 0;
        panelEl.style.opacity = "0";
        stopGlLoop();
        return;
      }

      isClosing = true;
      startProgress(0, CLOSE_DURATION_MS);
    };

    const onThemeChange = () => {
      requestAnimationFrame(() => {
        if (!glState || disposed) return;
        glState.program.uniforms.uPaperTone.value = readPaperToneVec3();
        dirty = true;
        if (isOpen) startGlLoop();
      });
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        stopGlLoop();
      } else if (isOpen && glState) {
        dirty = true;
        startGlLoop();
      }
    };

    const onContextLost = (e: Event) => {
      e.preventDefault();
      console.warn("ProjectHoverPreview WebGL context lost; switching to CSS fallback.");
      stopGlLoop();
      isOpen = false;
      panelEl.style.opacity = "0";
      if (!disposed) setUseGL(false);
    };

    const resizeObserver = new ResizeObserver(() => {
      if (!glState || disposed) return;
      const w = panelEl.clientWidth;
      const h = panelEl.clientHeight;
      if (w > 0 && h > 0) {
        const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
        glState.renderer.dpr = dpr;
        glState.renderer.setSize(w, h);
        glState.program.uniforms.uResolution.value = [w * dpr, h * dpr];
        dirty = true;
        if (isOpen) startGlLoop();
      }
    });

    const onResize = () => {
      if (window.innerWidth < 768) {
        closePanel();
        setCanMountPanel(false);
      }
    };

    const themeObserver = new MutationObserver(onThemeChange);
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "style"],
    });

    const panelObserver = new MutationObserver(() => {
      if (activeCardEl?.closest("[hidden]") || observedPanels.some((p) => p.hasAttribute("hidden"))) {
        clearDipTimer();
        dipActive = false;
        isClosing = false;
        isOpen = false;
        currentProgress = 0;
        activeCardEl = null;
        stopLerp();
        stopGlLoop();
        panelEl.style.transition = "none";
        panelEl.style.opacity = "0";
        void panelEl.offsetWidth;
        panelEl.style.transition = "";
      }
    });
    observedPanels.forEach((p) =>
      panelObserver.observe(p, { attributes: true, attributeFilter: ["hidden"] })
    );

    resizeObserver.observe(panelEl);
    containers.forEach((c) => {
      c.addEventListener("pointerover", onPointerOver);
      c.addEventListener("pointermove", onPointerMove);
      c.addEventListener("pointerleave", closePanel);
    });
    window.addEventListener(THEME_CHANGE_EVENT, onThemeChange);
    document.addEventListener("visibilitychange", onVisibilityChange);
    canvasEl.addEventListener("webglcontextlost", onContextLost);
    window.addEventListener("resize", onResize);

    return () => {
      disposed = true;
      stopLerp();
      stopGlLoop();
      clearDipTimer();
      if (activeAbort) activeAbort.abort();
      themeObserver.disconnect();
      panelObserver.disconnect();
      resizeObserver.disconnect();
      containers.forEach((c) => {
        c.removeEventListener("pointerover", onPointerOver);
        c.removeEventListener("pointermove", onPointerMove);
        c.removeEventListener("pointerleave", closePanel);
      });
      window.removeEventListener(THEME_CHANGE_EVENT, onThemeChange);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      canvasEl.removeEventListener("webglcontextlost", onContextLost);
      window.removeEventListener("resize", onResize);

      if (glState) {
        const { gl, placeholderTex } = glState;
        textureCache.forEach((entry) => {
          if (entry.texture.texture) gl.deleteTexture(entry.texture.texture);
        });
        textureCache.clear();
        if (placeholderTex.texture) gl.deleteTexture(placeholderTex.texture);
      }
    };
  }, [canMountPanel, useGL]);

  if (!canMountPanel) return null;

  return (
    <div
      ref={panelRef}
      className="preview-panel"
      aria-hidden="true"
      data-preview-mode={useGL ? "webgl" : "fallback"}
      style={{ opacity: 0, pointerEvents: "none" }}
    >
      {useGL ? (
        <canvas ref={canvasRef} className="preview-panel-canvas" />
      ) : (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img ref={imgRef} alt="" className="preview-panel-img" />
      )}
    </div>
  );
}
