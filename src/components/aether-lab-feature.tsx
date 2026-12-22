import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, ExternalLink, Gamepad2 } from "lucide-react";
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
    accent: "#d4a94e",
    liveUrl: "https://hms-ledger.vercel.app",
    image: "/screenshots/hmsledger.webp",
    imageAlt: "H.M.S. Ledger Victorian brass control desk with hyperbolic raymarched cathedral and live WAT/Hex view",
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
    accent: "#39ff88",
    liveUrl: "https://chrono-bureaucrat.vercel.app",
    image: "/screenshots/chronobureaucrat.webp",
    imageAlt: "Chrono-Bureaucrat 4D glowing tesseract, 250 fedora-wearing squirrels, AcornScript editor and hex dump",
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
      className="lp-section border-t-4 border-[var(--border)]"
      aria-label="Playable WebGPU Engineering Lab"
    >
      <div className="flex flex-wrap items-end justify-between gap-4 mb-8 lg:mb-10">
        <div className="max-w-2xl">
          <p className="lp-section-label mb-1.5">CH.03.5 // PLAYABLE R&amp;D LAB</p>
          <div className="relative inline-block pr-12 sm:pr-16">
            <RevealText as="h2" className="lp-heading !mb-0">
              Built from scratch. <em>Playable right now.</em>
            </RevealText>
            <span
              className="jp-sticker jp-accent top-0 sm:-top-2 right-0 -rotate-2"
              aria-hidden="true"
            >
              実験
            </span>
          </div>
        </div>
        <a
          href={LIVE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs font-bold uppercase tracking-[0.08em] text-primary underline decoration-dashed underline-offset-4 hover:opacity-80 transition-opacity shrink-0"
        >
          Launch AETHER-RUN ↗
        </a>
      </div>

      <RevealOnScroll className="rpg-palette-surface relative overflow-hidden border-4 border-[var(--border)] bg-[#1C1C20] text-[#EDEAE2] shadow-[8px_8px_0_#9A3221]">
        {/* Subtle halftone accent matching Dense Index */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage: "radial-gradient(#EDEAE2 1.1px, transparent 1.1px)",
            backgroundSize: "12px 12px",
          }}
        />

        <div className="relative grid grid-cols-1 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
          {/* Left: Showcase visual mosaic */}
          <div className="flex flex-col border-b-4 lg:border-b-0 lg:border-r-4 border-[#EDEAE2]/15">
            <a
              href={LIVE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="group relative block overflow-hidden bg-[#0E1015] aspect-[16/9]"
              aria-label="Play AETHER-VOX / AETHER-RUN in browser"
            >
              <Image
                src="/screenshots/case-studies/aether-vox/hero-vista.webp"
                alt="AETHER-RUN sky-ruin archway blasting open with real-time WebGPU voxel debris"
                width={1280}
                height={720}
                sizes="(max-width: 1024px) 100vw, 58vw"
                className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
              />
              <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 border-2 border-[#EDEAE2]/80 bg-[#1C1C20]/90 px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#EDEAE2]">
                <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#38e0ff] animate-pulse" />
                Live WebGPU Demo
              </span>
            </a>

            <div className="grid grid-cols-2 border-t-2 border-[#EDEAE2]/15">
              <div className="relative overflow-hidden aspect-[16/9] border-r-2 border-[#EDEAE2]/15 bg-[#0E1015]">
                <Image
                  src="/screenshots/case-studies/aether-vox/desktop-sky-course.webp"
                  alt="Floating WFC sky-ruin wall-run corridor in AETHER-RUN"
                  width={1280}
                  height={720}
                  sizes="(max-width: 1024px) 50vw, 29vw"
                  className="w-full h-full object-cover"
                />
                <span className="absolute bottom-1.5 left-2 font-mono text-[9px] font-bold uppercase tracking-[0.12em] bg-[#1C1C20]/85 px-1.5 py-0.5 text-[#EDEAE2]/90">
                  120Hz Sky-Ruins
                </span>
              </div>
              <div className="relative overflow-hidden aspect-[16/9] bg-[#0E1015]">
                <Image
                  src="/screenshots/case-studies/aether-vox/desktop-coop.webp"
                  alt="Peer-to-peer WebRTC co-op voxel mech avatar with floating nameplate"
                  width={1280}
                  height={720}
                  sizes="(max-width: 1024px) 50vw, 29vw"
                  className="w-full h-full object-cover"
                />
                <span className="absolute bottom-1.5 left-2 font-mono text-[9px] font-bold uppercase tracking-[0.12em] bg-[#1C1C20]/85 px-1.5 py-0.5 text-[#EDEAE2]/90">
                  P2P WebRTC Co-op
                </span>
              </div>
            </div>
          </div>

          {/* Right: Editorial specs & CTAs */}
          <div className="flex flex-col justify-between p-6 sm:p-8 lg:p-9 gap-6">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <span className="inline-flex items-center gap-1.5 bg-[#9A3221] px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#EDEAE2]">
                  <Gamepad2 size={12} aria-hidden="true" />
                  Personal Engine · 2026
                </span>
                <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#EDEAE2]/65">
                  Rust · WASM · Raw WebGPU · WGSL
                </span>
              </div>

              <h3
                className="text-3xl sm:text-4xl lg:text-[2.6rem] font-normal uppercase leading-[1.02] tracking-[0.03em] text-[#EDEAE2] mb-4"
                style={{ fontFamily: "var(--font-manga-heading)" }}
              >
                AETHER-VOX <span className="text-[#EDEAE2]/45">/</span>{" "}
                <span className="text-[#38e0ff]">AETHER-RUN</span>
              </h3>

              <p className="text-sm sm:text-[15px] leading-relaxed text-[#EDEAE2]/80 mb-5">
                A zero-dependency procedural voxel engine and 120Hz parkour game compiled from{" "}
                <code className="font-mono text-xs text-[#ffcf56]">#![no_std]</code> Rust to{" "}
                <code className="font-mono text-xs text-[#ffcf56]">wasm32</code> and rendered with
                hand-authored WGSL shaders. Features Wave Function Collapse sky-ruins, sparse 3D
                brickmap raytracing, destructible rigid-body debris, procedural WebAudio, and
                serverless WebRTC co-op.
              </p>

              {/* Telemetry 4-up grid */}
              <div className="grid grid-cols-2 gap-3 border-t-2 border-b-2 border-dashed border-[#EDEAE2]/20 py-4">
                {LAB_STATS.map((stat) => (
                  <div key={stat.label}>
                    <div className="font-mono text-xl sm:text-2xl font-black tracking-tight text-[#EDEAE2]">
                      {stat.value}
                    </div>
                    <div className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#38e0ff]">
                      {stat.label}
                    </div>
                    <div className="text-[11px] text-[#EDEAE2]/55">{stat.sublabel}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <a
                href={LIVE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 border-2 border-[#EDEAE2] bg-[#9A3221] px-5 py-3 font-mono text-xs font-bold uppercase tracking-[0.12em] text-[#EDEAE2] shadow-[4px_4px_0_#EDEAE2] transition-[transform,box-shadow] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[5px_5px_0_#EDEAE2] active:translate-x-1 active:translate-y-1 active:shadow-none focus-visible:outline-2 focus-visible:outline-[#38e0ff] focus-visible:outline-offset-2"
              >
                Play Live Demo
                <ExternalLink size={14} aria-hidden="true" />
              </a>
              <Link
                href="/projects/aether-vox"
                className="inline-flex items-center gap-1.5 border-2 border-[#EDEAE2]/40 bg-transparent px-4 py-3 font-mono text-xs font-bold uppercase tracking-[0.12em] text-[#EDEAE2] transition-[color,border-color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:border-[#38e0ff] hover:text-[#38e0ff] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-[#38e0ff] focus-visible:outline-offset-2"
              >
                Read Case Study
                <ArrowUpRight size={14} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </RevealOnScroll>

      {/* Companion zero-dependency R&D builds */}
      <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
        {COMPANION_LABS.map((lab) => (
          <RevealOnScroll
            key={lab.slug}
            className="rpg-palette-surface group relative flex flex-col overflow-hidden border-4 border-[var(--border)] bg-[#1C1C20] text-[#EDEAE2] shadow-[6px_6px_0_#9A3221]"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-[0.06]"
              style={{
                backgroundImage: "radial-gradient(#EDEAE2 1px, transparent 1px)",
                backgroundSize: "12px 12px",
              }}
            />

            <a
              href={lab.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="relative block overflow-hidden bg-[#0E1015] aspect-[16/9] border-b-2 border-[#EDEAE2]/15"
              aria-label={`Launch ${lab.title} live demo`}
            >
              <Image
                src={lab.image}
                alt={lab.imageAlt}
                width={800}
                height={450}
                sizes="(max-width: 768px) 100vw, 50vw"
                className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
              />
              <span className="absolute bottom-2 left-2 font-mono text-[9px] font-bold uppercase tracking-[0.12em] bg-[#1C1C20]/90 border border-[#EDEAE2]/30 px-2 py-0.5 text-[#EDEAE2]">
                {lab.tag}
              </span>
            </a>

            <div className="relative flex flex-1 flex-col justify-between p-5 sm:p-6 gap-5">
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-2.5">
                  <span className="bg-[#9A3221] px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-[#EDEAE2]">
                    {lab.badge}
                  </span>
                  <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#EDEAE2]/60">
                    {lab.stack}
                  </span>
                </div>

                <h3
                  className="text-2xl sm:text-[28px] font-normal uppercase leading-tight tracking-[0.03em] text-[#EDEAE2] mb-2.5"
                  style={{ fontFamily: "var(--font-manga-heading)" }}
                >
                  {lab.title}
                </h3>

                <p className="text-sm leading-relaxed text-[#EDEAE2]/78 mb-4">
                  {lab.summary}
                </p>

                <div className="grid grid-cols-3 gap-2 border-t border-b border-dashed border-[#EDEAE2]/20 py-3">
                  {lab.metrics.map((m) => (
                    <div key={m.label}>
                      <div className="font-mono text-base sm:text-lg font-black tracking-tight text-[#EDEAE2]">
                        {m.value}
                      </div>
                      <div
                        className="font-mono text-[9px] uppercase tracking-[0.08em]"
                        style={{ color: lab.accent }}
                      >
                        {m.label}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <a
                  href={lab.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 border-2 border-[#EDEAE2] bg-[#9A3221] px-4 py-2 font-mono text-[11px] font-bold uppercase tracking-[0.1em] text-[#EDEAE2] shadow-[3px_3px_0_#EDEAE2] transition-[transform,box-shadow] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[4px_4px_0_#EDEAE2] active:translate-x-[3px] active:translate-y-[3px] active:shadow-none focus-visible:outline-2 focus-visible:outline-[#38e0ff] focus-visible:outline-offset-2"
                >
                  Launch Live
                  <ExternalLink size={13} aria-hidden="true" />
                </a>
                <Link
                  href={`/projects/${lab.slug}`}
                  className="inline-flex items-center gap-1 border-2 border-[#EDEAE2]/35 bg-transparent px-3.5 py-2 font-mono text-[11px] font-bold uppercase tracking-[0.1em] text-[#EDEAE2] transition-[color,border-color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:border-[#38e0ff] hover:text-[#38e0ff] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-[#38e0ff] focus-visible:outline-offset-2"
                >
                  Case Study
                  <ArrowUpRight size={13} aria-hidden="true" />
                </Link>
              </div>
            </div>
          </RevealOnScroll>
        ))}
      </div>
    </section>
  );
}
