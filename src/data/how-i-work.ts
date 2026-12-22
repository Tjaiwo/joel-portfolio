export interface TraceEvent {
  tag: string;
  label: string;
  artifact: string;
  state: "done" | "active";
}

export interface ProcessStep {
  number: string;
  code: string;
  title: string;
  body: string;
  duration: string;
  outputLabel: string;
  trace: TraceEvent[];
}

export const HOW_I_WORK_STEPS: ProcessStep[] = [
  {
    number: "01",
    code: "ST:01 // LISTEN",
    title: "LISTEN",
    body: "Discovery, brief, requirements. What ships, by when, for whom.",
    duration: "DAY 01–02",
    outputLabel: "Signed scope & timeline",
    trace: [
      { tag: "INPUT", label: "Goals, audience & conversion targets", artifact: "brief.md", state: "done" },
      { tag: "AUDIT", label: "Existing site, competitors & SEO baseline", artifact: "audit-notes", state: "done" },
      { tag: "SCOPE", label: "Fixed deliverables, stack & milestone dates", artifact: "roadmap.pdf", state: "active" },
    ],
  },
  {
    number: "02",
    code: "ST:02 // CONCEPT",
    title: "CONCEPT",
    body: "Direction, moodboard, prototype. The shape of the thing before the thing.",
    duration: "DAY 03–05",
    outputLabel: "Approved visual direction",
    trace: [
      { tag: "IA", label: "Page hierarchy, nav & user flow map", artifact: "sitemap.json", state: "done" },
      { tag: "TYPE", label: "Palette, typography & art direction", artifact: "moodboard", state: "done" },
      { tag: "FLOW", label: "Clickable hero & core section structure", artifact: "wireframe", state: "active" },
    ],
  },
  {
    number: "03",
    code: "ST:03 // DESIGN",
    title: "DESIGN",
    body: "Visual system, components, motion. Crafted in Figma, or in code, or both.",
    duration: "WEEK 01–02",
    outputLabel: "Responsive system & UI review",
    trace: [
      { tag: "TOKENS", label: "Grid, spacing, color & component rules", artifact: "design-system", state: "done" },
      { tag: "SCREENS", label: "Desktop + mobile layouts across every route", artifact: "figma-link", state: "done" },
      { tag: "MOTION", label: "State polish, hover cues & reduced-motion", artifact: "prototype", state: "active" },
    ],
  },
  {
    number: "04",
    code: "ST:04 // BUILD",
    title: "BUILD",
    body: "Next.js, WordPress, or headless. Whatever the project actually needs.",
    duration: "SHIP + 30D",
    outputLabel: "Live launch & handover",
    trace: [
      { tag: "CODE", label: "Clean components, CMS schema & integrations", artifact: "staging-url", state: "done" },
      { tag: "QA", label: "Mobile 390px, a11y, SEO JSON-LD & speed pass", artifact: "cwv-report", state: "done" },
      { tag: "SHIP", label: "Production deploy, docs & 30-day bug support", artifact: "live-domain", state: "active" },
    ],
  },
];
