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
 * Lightweight IntersectionObserver reveal wrapper with immediate viewport check
 * so elements reached via hash anchors or fast programmatic scrolls never stay hidden.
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
