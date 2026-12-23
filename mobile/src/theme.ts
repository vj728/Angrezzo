// Angrezzo color palette — deep navy #0B1F4D and sky blue #5BC8F5,
// tuned for strong readability on phone screens.

export const COLORS = {
  navy: "#0B1F4D",
  navyDeep: "#071433",
  navyCard: "#122B66",
  navyBorder: "#1E3F8A",

  sky: "#5BC8F5",
  skyLight: "#8EDBFA",
  skySoft: "rgba(91, 200, 245, 0.16)",

  gold: "#FFB52E",

  text: "#F4F8FF",
  textMuted: "#B8C9E8",
  textOnSky: "#071433",

  correct: "#2ECC71",
  correctSoft: "rgba(46, 204, 113, 0.18)",
  wrong: "#FF6B6B",
  wrongSoft: "rgba(255, 107, 107, 0.18)",
} as const;

export const SPACE = {
  xs: 6,
  sm: 12,
  md: 18,
  lg: 24,
  xl: 32,
} as const;

export const RADIUS = {
  sm: 10,
  md: 16,
  lg: 22,
  pill: 999,
} as const;
