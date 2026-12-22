"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { LiveTime } from "@/components/live-time";

export function EditorialFooter() {
  return (
    <footer className="lp-footer">
      <div className="lp-footer-inner">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-8 pb-14 border-b border-[var(--obsidian-rule)]">
          <div className="md:col-span-5">
            <Link href="/" className="inline-flex items-center gap-3 mb-5 group">
              <span className="inline-flex items-center justify-center w-9 h-9 border border-[var(--obsidian-ink)]/25 bg-[var(--obsidian-ink)] text-[var(--obsidian)] font-serif text-base font-medium rounded-[2px] group-hover:bg-[var(--obsidian-accent)] group-hover:border-[var(--obsidian-accent)] transition-colors">
                JA
              </span>
              <span className="font-serif text-xl tracking-[-0.02em] text-[var(--obsidian-ink)]">
                Joel Akinlosotu
              </span>
            </Link>
            <p className="text-sm text-[var(--obsidian-muted)] max-w-[38ch] leading-relaxed">
              Independent web developer and designer in Lagos, building fast WordPress, Next.js, and bespoke interactive software for brands that value clarity.
            </p>
          </div>

          <div className="lp-footer-section md:col-span-2">
            <span className="label">Navigation</span>
            <ul className="space-y-2.5">
              <li><Link href="/">Work</Link></li>
              <li><Link href="/archive">Archive</Link></li>
              <li><Link href="/about">About</Link></li>
              <li><Link href="/contact">Contact</Link></li>
            </ul>
          </div>

          <div className="lp-footer-section md:col-span-3">
            <span className="label">Direct</span>
            <div className="space-y-2.5">
              <div>
                <a href="mailto:hello@joelakinlosotu.xyz">hello@joelakinlosotu.xyz</a>
              </div>
              <div className="flex items-center gap-2 pt-1 font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--obsidian-muted)]">
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--obsidian-accent)] availability-dot" aria-hidden="true" />
                Open for freelance work
              </div>
              <div className="pt-1 [&_.live-time]:!text-[var(--obsidian-muted)]">
                <LiveTime />
              </div>
            </div>
          </div>

          <div className="lp-footer-section md:col-span-2">
            <span className="label">Elsewhere</span>
            <ul className="space-y-2.5">
              <li>
                <a href="https://linkedin.com/in/joelakinlosotu" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1">
                  LinkedIn <ArrowUpRight size={12} aria-hidden="true" />
                </a>
              </li>
              <li>
                <a href="https://instagram.com/joelakinlosotu" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1">
                  Instagram <ArrowUpRight size={12} aria-hidden="true" />
                </a>
              </li>
              <li>
                <a href="https://github.com/Tjaiwo" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1">
                  GitHub <ArrowUpRight size={12} aria-hidden="true" />
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-wrap items-center justify-between gap-4 font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--obsidian-muted)]">
          <span>© {new Date().getFullYear()} Joel Akinlosotu</span>
          <span>Lagos, Nigeria · 6.52°N 3.38°E</span>
        </div>
      </div>
    </footer>
  );
}
