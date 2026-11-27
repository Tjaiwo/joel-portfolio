"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

interface RevealOnScrollProps {
  children: ReactNode;
  className?: string;
  delayMs?: number;
  as?: "div" | "figure" | "blockquote" | "p";
  style?: CSSProperties;
}

/**
 * Lightweight IntersectionObserver reveal wrapper without Framer Motion.
 * Toggles `.is-revealed` on intersect; reduced-motion media query renders immediately.
 */
export function RevealOnScroll({
  children,
  className = "",
  delayMs = 0,
  as = "div",
  style,
}: RevealOnScrollProps) {
  const ref = useRef<HTMLElement>(null);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced || typeof IntersectionObserver === "undefined") {
      setRevealed(true);
      return;
    }

    const node = ref.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setRevealed(true);
          observer.disconnect();
        }
      },
      { rootMargin: "0px 0px -40px 0px", threshold: 0.01 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const Tag = as;
  const mergedStyle = {
    ...style,
    "--reveal-delay": `${delayMs}ms`,
  } as CSSProperties;

  return (
    <Tag
      ref={ref as never}
      className={`reveal-on-scroll ${revealed ? "is-revealed" : ""} ${className}`.trim()}
      style={mergedStyle}
    >
      {children}
    </Tag>
  );
}
