"use client";

import {
  Children,
  Fragment,
  isValidElement,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactElement,
  type ReactNode,
} from "react";
import { durations, staggers } from "@/motion/tokens";

type WordToken =
  | { kind: "word"; text: string; em?: boolean; strong?: boolean }
  | { kind: "br" };

interface RevealTextProps {
  children: ReactNode;
  as?: "h1" | "h2" | "h3";
  className?: string;
  style?: CSSProperties;
  stagger?: number;
  duration?: number;
}

function extractPlainText(node: ReactNode): string {
  if (node === null || node === undefined || typeof node === "boolean") return "";
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(extractPlainText).join("");
  if (isValidElement(node)) {
    if (node.type === "br") return " ";
    const el = node as ReactElement<{ children?: ReactNode }>;
    return extractPlainText(el.props.children);
  }
  return "";
}

function tokenizeChildren(
  node: ReactNode,
  flags: { em?: boolean; strong?: boolean } = {}
): WordToken[] {
  const out: WordToken[] = [];
  Children.forEach(node, (child) => {
    if (child === null || child === undefined || typeof child === "boolean") return;
    if (typeof child === "string" || typeof child === "number") {
      const parts = String(child).split(/\s+/).filter(Boolean);
      for (const part of parts) {
        out.push({ kind: "word", text: part, ...flags });
      }
      return;
    }
    if (isValidElement(child)) {
      if (child.type === "br") {
        out.push({ kind: "br" });
        return;
      }
      const nextFlags = {
        em: flags.em || child.type === "em" || child.type === "i",
        strong: flags.strong || child.type === "strong" || child.type === "b",
      };
      const el = child as ReactElement<{ children?: ReactNode }>;
      out.push(...tokenizeChildren(el.props.children, nextFlags));
    }
  });
  return out;
}

type WordOnly = Extract<WordToken, { kind: "word" }>;

function renderLineTokens(line: WordOnly[]): ReactNode {
  const runs: { text: string; em?: boolean; strong?: boolean }[] = [];
  for (const w of line) {
    const prev = runs[runs.length - 1];
    if (prev && Boolean(prev.em) === Boolean(w.em) && Boolean(prev.strong) === Boolean(w.strong)) {
      prev.text = `${prev.text} ${w.text}`;
    } else {
      runs.push({ text: w.text, em: w.em, strong: w.strong });
    }
  }

  return runs.map((run, idx) => {
    let content: ReactNode = run.text;
    if (run.em) content = <em>{content}</em>;
    if (run.strong) content = <strong>{content}</strong>;
    return (
      <Fragment key={idx}>
        {idx > 0 ? " " : null}
        {content}
      </Fragment>
    );
  });
}

function measureLinesFromDom(container: HTMLElement, tokens: WordToken[]): WordOnly[][] {
  const wordEls = Array.from(container.querySelectorAll<HTMLElement>("[data-rt-word]"));
  const rectByIdx = new Map<number, number>();
  for (const el of wordEls) {
    const idx = Number(el.dataset.rtWord);
    const rects = el.getClientRects();
    if (rects.length > 0) {
      rectByIdx.set(idx, rects[0].top);
    }
  }

  const result: WordOnly[][] = [];
  let current: WordOnly[] = [];
  let currentTop: number | null = null;

  tokens.forEach((tok, i) => {
    if (tok.kind === "br") {
      if (current.length > 0) {
        result.push(current);
        current = [];
        currentTop = null;
      }
      return;
    }

    const top = rectByIdx.get(i);
    if (top !== undefined && currentTop !== null && Math.abs(top - currentTop) > 4) {
      if (current.length > 0) {
        result.push(current);
      }
      current = [tok];
      currentTop = top;
    } else {
      if (top !== undefined && currentTop === null) {
        currentTop = top;
      }
      current.push(tok);
    }
  });

  if (current.length > 0) {
    result.push(current);
  }
  return result;
}

/**
 * Masked line-by-line heading reveal.
 * Renders flat until document.fonts.ready, splits via getClientRects(),
 * preserves full plain-text aria-label, and collapses to inline text under reduced-motion.
 */
export function RevealText({
  children,
  as = "h2",
  className = "",
  style,
  stagger = staggers.lines,
  duration = durations.base,
}: RevealTextProps) {
  const ref = useRef<HTMLHeadingElement>(null);
  const [fontsReady, setFontsReady] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [lines, setLines] = useState<WordOnly[][] | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [measureTick, setMeasureTick] = useState(0);

  const plainText = useMemo(
    () => extractPlainText(children).replace(/\s+/g, " ").trim(),
    [children]
  );
  const tokens = useMemo(() => tokenizeChildren(children), [children]);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      setReduced(true);
      setRevealed(true);
      return;
    }

    let cancelled = false;
    const readyPromise =
      typeof document !== "undefined" && document.fonts?.ready
        ? document.fonts.ready
        : Promise.resolve();

    readyPromise.then(() => {
      if (!cancelled) {
        setFontsReady(true);
        setMeasureTick((t) => t + 1);
      }
    });

    let lastWidth = typeof window !== "undefined" ? window.innerWidth : 0;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const onResize = () => {
      const nextWidth = window.innerWidth;
      if (nextWidth === lastWidth) return;
      lastWidth = nextWidth;
      clearTimeout(timer);
      timer = setTimeout(() => {
        setLines(null);
        setMeasureTick((t) => t + 1);
      }, 150);
    };

    window.addEventListener("resize", onResize);
    return () => {
      cancelled = true;
      clearTimeout(timer);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  useLayoutEffect(() => {
    if (reduced || !fontsReady || lines !== null) return;
    const node = ref.current;
    if (!node) return;
    const measured = measureLinesFromDom(node, tokens);
    if (measured.length > 0) {
      setLines(measured);
    }
  }, [reduced, fontsReady, lines, measureTick, tokens]);

  useEffect(() => {
    if (reduced || !fontsReady || lines === null || revealed) return;
    const node = ref.current;
    if (!node || typeof IntersectionObserver === "undefined") {
      setRevealed(true);
      return;
    }

    const revealIfInOrAboveView = () => {
      const rect = node.getBoundingClientRect();
      if (rect.top < window.innerHeight + 80) {
        setRevealed(true);
        return true;
      }
      return false;
    };

    if (revealIfInOrAboveView()) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setRevealed(true);
          observer.disconnect();
          window.removeEventListener("scroll", onScroll);
        }
      },
      { rootMargin: "0px 0px 40px 0px", threshold: 0.01 }
    );

    const onScroll = () => {
      if (revealIfInOrAboveView()) {
        observer.disconnect();
        window.removeEventListener("scroll", onScroll);
      }
    };

    observer.observe(node);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, [reduced, fontsReady, lines, revealed]);

  const Tag = as;

  if (reduced) {
    return (
      <Tag ref={ref} aria-label={plainText} className={className} style={style}>
        <span className="line-mask" aria-hidden="true">
          <span className="line-inner is-revealed">{children}</span>
        </span>
      </Tag>
    );
  }

  if (lines === null) {
    let seenWord = false;
    return (
      <Tag ref={ref} aria-label={plainText} className={className} style={style}>
        <span aria-hidden="true">
          {tokens.map((tok, i) => {
            if (tok.kind === "br") {
              seenWord = false;
              return <br key={i} data-rt-br={i} />;
            }
            const prefix = seenWord ? " " : "";
            seenWord = true;
            let inner: ReactNode = tok.text;
            if (tok.em) inner = <em>{inner}</em>;
            if (tok.strong) inner = <strong>{inner}</strong>;
            return (
              <Fragment key={i}>
                {prefix}
                <span data-rt-word={i}>{inner}</span>
              </Fragment>
            );
          })}
        </span>
      </Tag>
    );
  }

  return (
    <Tag ref={ref} aria-label={plainText} className={className} style={style}>
      {lines.map((line, lineIdx) => (
        <span key={lineIdx} className="line-mask" aria-hidden="true">
          <span
            className={`line-inner${revealed ? " is-revealed" : ""}`}
            style={
              {
                "--line-delay": `${Math.round(lineIdx * stagger * 1000)}ms`,
                transitionDuration: `${duration}s`,
              } as CSSProperties
            }
          >
            {renderLineTokens(line)}
          </span>
        </span>
      ))}
    </Tag>
  );
}
