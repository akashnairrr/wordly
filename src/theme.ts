// Design tokens, safe to import from server components. The MUI theme built from them is in mui-theme.ts.

// Palette: warm paper, near-black ink, one indigo accent (after the calm, bookish dictionary apps on Mobbin).
// Light: paper background, white cards, ink text. Dark flips it: a warm charcoal background, paper text, a lighter
// indigo. Token names are roles: bg, surface (cards), ink (text), accent (links, highlights, active states).
export const LIGHT = {
  bg: "#f4f1ea",
  // The wordly wordmark (and tab icon): near-black, cream in dark mode.
  logo: "#1f1d1b",
  accent: "#3d4ed8",
  ink: "#1f1d1a",
  surface: "#ffffff",
  muted: "#625c53", // 5.9:1 on bg
  line: "#e5dfd3",
  lineStrong: "#cfc6b5",
  // Accent-tinted fills: selected states, highlighted words, the daily card.
  tintSoft: "#e7e9fb",
  // Filled buttons: ink pills.
  primary: "#1f1d1a",
  onPrimary: "#f4f1ea",
  onAccent: "#ffffff",
  warning: "#6f5208",
  warningSoft: "#f1e3b5",
  danger: "#a8432c",
  dangerSoft: "#f4dccf",
  // Example-sentence word colours (text / background), beside tintSoft and warningSoft.
  orange: "#8a4317",
  orangeSoft: "#f6dcc7",
  green: "#3d6a2a",
  greenSoft: "#dce9d3",
  purple: "#5b3e8f",
  purpleSoft: "#e5ddf2",
  shadow: "0 1px 2px rgb(31 29 26 / 0.04), 0 8px 24px rgb(31 29 26 / 0.06)",
  backdrop: "rgb(31 29 26 / 0.35)",
  flagRing: "rgb(31 29 26 / 0.12)",
}

// Text 14:1 on the background, muted 7:1, every text / soft pair 6:1 or better.
export const DARK: typeof LIGHT = {
  bg: "#151412",
  logo: "#f1ece2",
  accent: "#a3adff",
  ink: "#f1ece2",
  surface: "#1f1d1a",
  muted: "#a9a296",
  line: "#2f2c27",
  lineStrong: "#4a453d",
  tintSoft: "#252946",
  primary: "#f1ece2",
  onPrimary: "#151412",
  onAccent: "#151412",
  warning: "#e8c66a",
  warningSoft: "#3b3214",
  danger: "#f2957c",
  dangerSoft: "#43241c",
  orange: "#f3b48c",
  orangeSoft: "#45291a",
  green: "#b5d69e",
  greenSoft: "#25391d",
  purple: "#cdb9ef",
  purpleSoft: "#33284a",
  shadow: "0 1px 2px rgb(0 0 0 / 0.3), 0 8px 24px rgb(0 0 0 / 0.25)",
  backdrop: "rgb(0 0 0 / 0.55)",
  flagRing: "rgb(255 255 255 / 0.15)",
}

type Token = keyof typeof LIGHT

/** CSS custom properties for one palette (--c-merino…); the MUI theme puts LIGHT on :root and DARK on .dark. */
export const cssVars = (p: typeof LIGHT) =>
  Object.fromEntries(Object.entries(p).map(([k, v]) => [`--c-${k}`, v])) as Record<string, string>

/** Colours for sx and styles: CSS variables, so they follow the light / dark scheme without re-rendering. */
export const C = Object.fromEntries(Object.keys(LIGHT).map((k) => [k, `var(--c-${k})`])) as Record<Token, string>

export const RADIUS = 20
export const RADIUS_SM = 12
export const Z = { header: 10, sticky: 20 } as const

export const displayFontSx = {
  fontFamily: "var(--font-display), Georgia, serif",
  fontVariationSettings: '"SOFT" 50, "WONK" 0',
  fontWeight: 600,
} as const

export const numSx = { fontVariantNumeric: "tabular-nums" } as const

/** Content column: 880px wide with safe-area gutters. */
export const columnSx = {
  maxWidth: 880,
  mx: "auto",
  pl: "max(16px, env(safe-area-inset-left))",
  pr: "max(16px, env(safe-area-inset-right))",
} as const

/** Wider frame for the header and the home page, so big screens aren't mostly empty sides. */
export const wideColumnSx = {
  ...columnSx,
  maxWidth: 1200,
  pl: { xs: "max(16px, env(safe-area-inset-left))", md: "max(32px, env(safe-area-inset-left))" },
  pr: { xs: "max(16px, env(safe-area-inset-right))", md: "max(32px, env(safe-area-inset-right))" },
} as const

/** The wordly wordmark as it was first drawn: soft, wonky Fraunces, extra bold. */
export const logoSx = {
  fontFamily: "var(--font-display), Georgia, serif",
  fontVariationSettings: '"SOFT" 100, "WONK" 1',
  fontWeight: 800,
  color: "var(--c-logo)",
  textDecoration: "none",
  lineHeight: 1,
} as const

/** White card on the paper background. */
export const cardSx = {
  bgcolor: "var(--c-surface)",
  borderRadius: `${RADIUS}px`,
  boxShadow: "var(--c-shadow)",
  border: "1px solid var(--c-line)",
} as const

/** Small uppercase section label ("SYNONYMS", "MEANING"). */
export const labelSx = {
  fontSize: 12,
  fontWeight: 600,
  letterSpacing: "0.08em",
  textTransform: "uppercase",
  color: "var(--c-muted)",
} as const
