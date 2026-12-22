import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, ExternalLink } from "lucide-react";
import { RevealOnScroll } from "@/components/reveal-on-scroll";
import { RevealText } from "@/components/reveal-text";

const LIVE_URL = "https://aether-vox-webgpu.vercel.app";

const LAB_STATS = [
  { value: "120.7 KB", label: "WASM Core", sublabel: "Rust no_std" },
  { value: "0", label: "External Deps", sublabel: "Math, physics & WebGPU" },
  { value: "120 Hz", label: "Parkour", sublabel: "Wall-run, slide & dash" },
  { value: "4-Player", label: "WebRTC Co-op", sublabel: "Zero backend servers" },
] as const;

const COMPANION_LABS = [
  {
    slug: "hms-ledger",
    badge: "Systems · 2026",
    stack: "BrassC → WASM · Raft · WebGL2 · AudioWorklet",
    title: "H.M.S. Ledger",
    liveUrl: "https://hms-ledger.vercel.app",
    image: "/screenshots/hmsledger.webp",
    imageAlt:
      "H.M.S. Ledger Victorian brass control desk with hyperbolic raymarched cathedral and live WAT/Hex view",
    tag: "Raw WASM + 7-Worker Raft",
    summary:
      "A borrow-checked Victorian telegraph compiler emitting raw MVP .wasm bytecode, replicated across 7 isolated WebWorker Raft stations inside a Poincaré-ball hyperbolic raymarcher with lock-free SharedArrayBuffer audio.",
    metrics: [
      { value: "500/500", label: "Fuzz Tests" },
      { value: "7 Nodes", label: "WebWorker Raft" },
      { value: "0", label: "External Deps" },
    ],
  },
  {
    slug: "chrono-bureaucrat",
    badge: "Creative VM · 2026",
    stack: "AcornScript VM · WebGL2 4D · WebAudio",
    title: "Chrono-Bureaucrat",
    liveUrl: "https://chrono-bureaucrat.vercel.app",
    image: "/screenshots/chronobureaucrat.webp",
    imageAlt:
      "Chrono-Bureaucrat 4D glowing tesseract, 250 fedora-wearing squirrels, AcornScript editor and hex dump",
    tag: "Esoteric VM + 4D Tesseract",
    summary:
      "A Turing-complete bureaucratic language and gas-limited stack VM hot-patching tax policy on 250 rigid-body fedora-wearing squirrels bouncing inside a raw WebGL2 4D hypercube with a procedural baroque harpsichord.",
    metrics: [
      { value: "250", label: "Rigid-Body Units" },
      { value: "40", label: "VM Opcodes" },
      { value: "26/26", label: "node:test Checks" },
    ],
  },
] as const;

export function AetherLabFeature() {
  return (
    <section
      id="playable-lab"
      className="relative isolate overflow-hidden bg-[var(--obsidian)] text-[var(--obsidian-ink)] border-y-4 border-[var(--border)]"
      aria-label="Playable R&D Engineering Lab"
    >
      <div className="halftone-dark" aria-hidden="true" />
      <div className="lp-section relative z-10">
        <div className="flex flex-wrap items-end justify-between gap-6 mb-10 lg:mb-12">
          <div className="max-w-2xl">
            <RevealText
              as="h2"
              className="uppercase tracking-[0.025em] leading-[1] text-[var(--obsidian-ink)] mb-3"
              style={{ fontFamily: "var(--font-manga-heading)", fontSize: "clamp(2.25rem, 4.6vw, 3.85rem)" }}
            >
              Built from scratch.{" "}
              <em className="text-[var(--obsidian-accent)]">Playable now.</em>
            </RevealText>
            <p className="text-sm sm:text-base text-[var(--obsidian-muted)] max-w-[54ch] leading-relaxed">
              Independent R&amp;D experiments in Rust, raw WebAssembly bytecode, WebGPU shaders, and browser-native distributed systems.
            </p>
          </div>
          <a
            href={LIVE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 pb-1 border-b border-[var(--obsidian-accent)] font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--obsidian-accent)] hover:text-[var(--obsidian-ink)] hover:border-[var(--obsidian-ink)] transition-colors shrink-0"
          >
            Launch AETHER-RUN <ArrowUpRight size={13} aria-hidden="true" />
          </a>
        </div>

        {/* Flagship Lab Feature */}
        <RevealOnScroll className="border-4 border-[var(--obsidian-rule)] bg-[var(--obsidian-surface)] shadow-[8px_8px_0_var(--primary)] overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
            <div className="flex flex-col border-b-4 lg:border-b-0 lg:border-r-4 border-[var(--obsidian-rule)]">
              <a
                href={LIVE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative block overflow-hidden bg-[#0A0B0D] aspect-[16/9]"
                aria-label="Play AETHER-VOX / AETHER-RUN in browser"
              >
                <Image
                  src="/screenshots/case-studies/aether-vox/hero-vista.webp"
                  alt="AETHER-RUN sky-ruin archway blasting open with real-time WebGPU voxel debris"
                  width={1280}
                  height={720}
                  sizes="(max-width: 1024px) 100vw, 58vw"
                  className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                />
                <span className="absolute top-3.5 left-3.5 inline-flex items-center gap-2 border border-[var(--obsidian-rule)] bg-[var(--obsidian)]/88 backdrop-blur-sm px-2.5 py-1 rounded-[2px] font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--obsidian-ink)]">
                  <span className="inline-block h-1.5 w-1.5 rounded-full bg-[var(--obsidian-accent)] availability-dot" />
                  Live WebGPU Demo
                </span>
              </a>

              <div className="grid grid-cols-2 border-t border-[var(--obsidian-rule)]">
                <div className="relative overflow-hidden aspect-[16/9] border-r border-[var(--obsidian-rule)] bg-[#0A0B0D]">
                  <Image
                    src="/screenshots/case-studies/aether-vox/desktop-sky-course.webp"
                    alt="Floating WFC sky-ruin wall-run corridor in AETHER-RUN"
                    width={1280}
                    height={720}
                    sizes="(max-width: 1024px) 50vw, 29vw"
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute bottom-2 left-2.5 font-mono text-[9px] uppercase tracking-[0.1em] bg-[var(--obsidian)]/85 px-2 py-0.5 rounded-[2px] text-[var(--obsidian-ink)]/90">
                    120Hz Sky-Ruins
                  </span>
                </div>
                <div className="relative overflow-hidden aspect-[16/9] bg-[#0A0B0D]">
                  <Image
                    src="/screenshots/case-studies/aether-vox/desktop-coop.webp"
                    alt="Peer-to-peer WebRTC co-op voxel mech avatar with floating nameplate"
                    width={1280}
                    height={720}
                    sizes="(max-width: 1024px) 50vw, 29vw"
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute bottom-2 left-2.5 font-mono text-[9px] uppercase tracking-[0.1em] bg-[var(--obsidian)]/85 px-2 py-0.5 rounded-[2px] text-[var(--obsidian-ink)]/90">
                    P2P WebRTC Co-op
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-col justify-between p-6 sm:p-8 lg:p-10 gap-8">
              <div>
                <div className="flex flex-wrap items-center gap-3 mb-4 font-mono text-[10px] uppercase tracking-[0.12em]">
                  <span className="text-[var(--obsidian-accent)]">Personal Engine · 2026</span>
                  <span className="text-[var(--obsidian-muted)]">·</span>
                  <span className="text-[var(--obsidian-muted)]">Rust · WASM · WebGPU · WGSL</span>
                </div>

                <h3 className="text-3xl sm:text-4xl font-normal uppercase tracking-[0.03em] leading-[1.02] text-[var(--obsidian-ink)] mb-4" style={{ fontFamily: "var(--font-manga-heading)" }}>
                  AETHER-VOX / <em className="text-[#38e0ff]">AETHER-RUN</em>
                </h3>

                <p className="text-sm sm:text-[15px] leading-relaxed text-[var(--obsidian-muted)] mb-7">
                  A zero-dependency procedural voxel engine and 120Hz parkour game compiled from{" "}
                  <code className="font-mono text-xs text-[var(--obsidian-ink)]">#![no_std]</code> Rust to{" "}
                  <code className="font-mono text-xs text-[var(--obsidian-ink)]">wasm32</code> and rendered with hand-authored WGSL shaders. Features Wave Function Collapse sky-ruins, sparse 3D brickmap raytracing, destructible rigid-body debris, procedural WebAudio, and serverless WebRTC co-op.
                </p>

                <dl className="grid grid-cols-2 gap-y-5 gap-x-6 border-y border-[var(--obsidian-rule)] py-5">
                  {LAB_STATS.map((stat) => (
                    <div key={stat.label}>
                      <dd className="font-mono text-xl sm:text-2xl font-medium tracking-tight text-[var(--obsidian-ink)] tabular-nums">
                        {stat.value}
                      </dd>
                      <dt className="font-mono text-[10px] uppercase tracking-[0.1em] text-[var(--obsidian-accent)] mt-0.5">
                        {stat.label}
                      </dt>
                      <div className="text-[11px] text-[var(--obsidian-muted)] mt-0.5">
                        {stat.sublabel}
                      </div>
                    </div>
                  ))}
                </dl>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <a
                  href={LIVE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-vermilion"
                >
                  Play live demo <ExternalLink size={14} aria-hidden="true" />
                </a>
                <Link href="/projects/aether-vox" className="btn-ghost-dark">
                  Read case study <ArrowUpRight size={14} aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </RevealOnScroll>

        {/* Companion R&D Builds */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
          {COMPANION_LABS.map((lab) => (
            <RevealOnScroll
              key={lab.slug}
              className="group flex flex-col border-4 border-[var(--obsidian-rule)] bg-[var(--obsidian-surface)] shadow-[6px_6px_0_var(--primary)] overflow-hidden transition-transform duration-150 hover:-translate-x-0.5 hover:-translate-y-0.5"
            >
              <a
                href={lab.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="relative block overflow-hidden bg-[#0A0B0D] aspect-[16/9] border-b-4 border-[var(--obsidian-rule)]"
                aria-label={`Launch ${lab.title} live demo`}
              >
                <Image
                  src={lab.image}
                  alt={lab.imageAlt}
                  width={800}
                  height={450}
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                />
                <span className="absolute bottom-2.5 left-3 font-mono text-[9px] uppercase tracking-[0.1em] bg-[var(--obsidian)]/88 border border-[var(--obsidian-rule)] px-2 py-0.5 rounded-[2px] text-[var(--obsidian-ink)]">
                  {lab.tag}
                </span>
              </a>

              <div className="flex flex-1 flex-col justify-between p-6 sm:p-7 gap-6">
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-3 font-mono text-[10px] uppercase tracking-[0.1em]">
                    <span className="text-[var(--obsidian-accent)]">{lab.badge}</span>
                    <span className="text-[var(--obsidian-muted)]">·</span>
                    <span className="text-[var(--obsidian-muted)]">{lab.stack}</span>
                  </div>

                  <h3 className="text-2xl sm:text-3xl font-normal uppercase tracking-[0.03em] leading-[1.08] text-[var(--obsidian-ink)] mb-3" style={{ fontFamily: "var(--font-manga-heading)" }}>
                    {lab.title}
                  </h3>

                  <p className="text-sm leading-relaxed text-[var(--obsidian-muted)] mb-5">
                    {lab.summary}
                  </p>

                  <dl className="grid grid-cols-3 gap-3 border-y border-[var(--obsidian-rule)] py-3.5">
                    {lab.metrics.map((m) => (
                      <div key={m.label}>
                        <dd className="font-mono text-base sm:text-lg font-medium tracking-tight text-[var(--obsidian-ink)] tabular-nums">
                          {m.value}
                        </dd>
                        <dt className="font-mono text-[9px] uppercase tracking-[0.08em] text-[var(--obsidian-muted)] mt-0.5">
                          {m.label}
                        </dt>
                      </div>
                    ))}
                  </dl>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <a
                    href={lab.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-vermilion !py-2.5 !px-4 text-xs"
                  >
                    Launch live <ExternalLink size={13} aria-hidden="true" />
                  </a>
                  <Link href={`/projects/${lab.slug}`} className="btn-ghost-dark !py-2.5 !px-4 text-xs">
                    Case study <ArrowUpRight size={13} aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </RevealOnScroll>
          ))}
        </div>
      </div>
    </section>
  );
}
