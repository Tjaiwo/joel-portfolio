export const easings = {
  editorial: [0.22, 1, 0.36, 1] as const,
  tactile: [0.34, 1.56, 0.64, 1] as const,
  linear: [0, 0, 1, 1] as const,
};

export const cssEasings = {
  editorial: "cubic-bezier(0.22, 1, 0.36, 1)",
  tactile: "cubic-bezier(0.34, 1.56, 0.64, 1)",
  linear: "linear",
} as const;

export const durations = {
  fast: 0.2,
  base: 0.4,
  slow: 0.8,
} as const;

export const staggers = {
  lines: 0.06,
  cards: 0.08,
} as const;

export const motionCssVars = {
  "--ease-editorial": cssEasings.editorial,
  "--ease-tactile": cssEasings.tactile,
  "--ease-linear": cssEasings.linear,
  "--duration-fast": `${durations.fast}s`,
  "--duration-base": `${durations.base}s`,
  "--duration-slow": `${durations.slow}s`,
} as const;
