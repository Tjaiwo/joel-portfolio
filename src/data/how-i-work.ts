export interface ProcessStep {
  number: string;
  code: string;
  title: string;
  body: string;
}

export const HOW_I_WORK_STEPS: ProcessStep[] = [
  {
    number: "01",
    code: "ST:01 // LISTEN",
    title: "LISTEN",
    body: "Discovery, brief, requirements. What ships, by when, for whom.",
  },
  {
    number: "02",
    code: "ST:02 // CONCEPT",
    title: "CONCEPT",
    body: "Direction, moodboard, prototype. The shape of the thing before the thing.",
  },
  {
    number: "03",
    code: "ST:03 // DESIGN",
    title: "DESIGN",
    body: "Visual system, components, motion. Crafted in Figma, or in code, or both.",
  },
  {
    number: "04",
    code: "ST:04 // BUILD",
    title: "BUILD",
    body: "Next.js, WordPress, or headless. Whatever the project actually needs.",
  },
];
