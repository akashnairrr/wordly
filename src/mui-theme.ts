"use client"

import { createTheme } from "@mui/material/styles"
import { C, cssVars, DARK, displayFontSx, LIGHT, RADIUS, RADIUS_SM } from "./theme"

const headingSx = { ...displayFontSx, fontWeight: 600, lineHeight: 1.1, textWrap: "balance", color: C.ink } as const

// MUI computes hover and disabled shades from these, so they take real colours; styles below use C's variables.
const palette = (p: typeof LIGHT) => ({
  primary: { main: p.primary, contrastText: p.onPrimary },
  secondary: { main: p.accent, contrastText: p.onAccent },
  error: { main: p.danger, light: p.dangerSoft },
  background: { default: p.bg, paper: p.surface },
  text: { primary: p.ink, secondary: p.muted },
  divider: p.line,
})

export const theme = createTheme({
  // Light until the toggle switches to dark; the choice is kept in localStorage (mui-mode). Default mode is set in
  // ThemeRegistry and the root layout's InitColorSchemeScript.
  cssVariables: { colorSchemeSelector: "class" },
  colorSchemes: { light: { palette: palette(LIGHT) }, dark: { palette: palette(DARK) } },
  shape: { borderRadius: RADIUS_SM },
  typography: {
    fontFamily: "var(--font-body), system-ui, sans-serif",
    body1: { fontSize: 16, lineHeight: 1.55 },
    body2: { fontSize: 14, color: C.muted },
    h1: { ...headingSx, fontSize: "clamp(32px, 6vw, 44px)", fontWeight: 600, letterSpacing: "-0.01em" },
    h2: { ...headingSx, fontSize: 24 },
    h3: { ...headingSx, fontSize: 19 },
    button: { textTransform: "none", fontWeight: 600, fontSize: 15 },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        ":root": cssVars(LIGHT),
        ":root.dark": cssVars(DARK),
        // Always keep the scrollbar's track, so short pages (no scrollbar) and long ones line up instead of the whole
        // app shifting sideways when you move between them. (scrollbar-gutter: stable isn't honoured everywhere.)
        html: {
          overflowY: "scroll",
          // Slim scrollbars in the app's colours (Chrome, Edge, Firefox); the ::-webkit rules below cover Safari.
          scrollbarWidth: "thin",
          scrollbarColor: `${C.lineStrong} transparent`,
        },
        "::-webkit-scrollbar": { width: 10, height: 10, background: "transparent" },
        "::-webkit-scrollbar-thumb": {
          background: C.lineStrong,
          borderRadius: 999,
          border: `2px solid ${C.bg}`,
        },
        "::-webkit-scrollbar-thumb:hover": { background: C.muted },
        body: { WebkitFontSmoothing: "antialiased" },
        p: { textWrap: "pretty" },
        "::selection": { background: C.accent, color: C.onAccent },
        ":focus-visible": { outline: `2px solid ${C.ink}`, outlineOffset: 2 },
      },
    },
    // Flat: no ripples, no elevation shadows.
    MuiButtonBase: { defaultProps: { disableRipple: true } },
    MuiPaper: {
      defaultProps: { elevation: 0 },
      styleOverrides: {
        root: { backgroundImage: "none" },
        // Outlined papers are the app's cards: white on paper, soft shadow.
        outlined: { borderColor: C.line, borderRadius: RADIUS, background: C.surface, boxShadow: C.shadow },
      },
    },
    MuiButton: {
      defaultProps: { disableElevation: true, variant: "contained" },
      styleOverrides: {
        root: { borderRadius: 999, minHeight: 44, paddingInline: 20, gap: 8, "&.Mui-disabled": { opacity: 0.4 } },
        contained: { "&.Mui-disabled": { background: C.primary, color: C.onPrimary } },
        outlined: {
          borderWidth: 1.5,
          borderColor: "currentColor",
          "&:hover": { borderWidth: 1.5, background: C.tintSoft },
        },
        text: { color: C.muted, paddingInline: 12, "&:hover": { color: C.ink, background: "transparent" } },
      },
    },
    MuiIconButton: { styleOverrides: { root: { "&:hover": { background: C.tintSoft } } } },
    MuiLink: {
      defaultProps: { underline: "always" },
      styleOverrides: { root: { color: "inherit", textUnderlineOffset: 3 } },
    },
    MuiChip: {
      styleOverrides: {
        root: { fontSize: 13, fontWeight: 500, height: "auto", minHeight: 26, borderRadius: 999 },
        label: { paddingInline: 10, paddingBlock: 3 },
        outlined: { borderColor: C.lineStrong, color: C.muted },
      },
    },
    MuiLinearProgress: {
      defaultProps: { variant: "determinate" },
      styleOverrides: {
        root: { height: 6, borderRadius: 999, background: C.line },
        bar: { background: C.accent, borderRadius: 999 },
      },
    },
    MuiSlider: { defaultProps: { color: "secondary" } },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          background: C.surface,
          borderRadius: RADIUS_SM,
          minHeight: 48,
          "& .MuiOutlinedInput-notchedOutline": { borderColor: C.line },
          "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: C.lineStrong },
          "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: C.accent, borderWidth: 1.5 },
        },
      },
    },
    // Segmented filters: plain labels, Rock Blue underline on the selected one.
    MuiToggleButtonGroup: {
      styleOverrides: {
        root: {
          gap: 4,
          maxWidth: "100%",
          overflowX: "auto",
          scrollbarWidth: "none",
          borderBottom: `1px solid ${C.line}`,
          borderRadius: 0,
        },
        grouped: { border: 0, borderRadius: 0, margin: 0, "&:not(:first-of-type)": { borderLeft: 0, marginLeft: 0 } },
      },
    },
    MuiToggleButton: {
      styleOverrides: {
        root: {
          border: 0,
          borderRadius: 0,
          padding: "10px 12px",
          fontSize: 15,
          fontWeight: 400,
          color: C.muted,
          whiteSpace: "nowrap",
          borderBottom: "3px solid transparent",
          "&:hover": { background: "transparent", color: C.ink },
          "&.Mui-selected, &.Mui-selected:hover": {
            background: "transparent",
            color: C.ink,
            fontWeight: 600,
            borderBottomColor: C.accent,
          },
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: { borderColor: C.line, paddingInline: 0, paddingBlock: 8, fontSize: 17, color: C.ink },
        head: { fontWeight: 400 },
      },
    },
    MuiDialog: {
      styleOverrides: { paper: { borderRadius: RADIUS, padding: 8, maxWidth: "min(420px, calc(100vw - 32px))" } },
    },
    MuiBackdrop: {
      styleOverrides: { root: { "&:not(.MuiBackdrop-invisible)": { background: C.backdrop } } },
    },
    MuiAlert: {
      defaultProps: { icon: false },
      styleOverrides: {
        root: { borderRadius: RADIUS_SM, fontSize: 15, color: C.ink, background: C.tintSoft, padding: "6px 14px" },
      },
    },
    MuiSkeleton: {
      defaultProps: { variant: "rounded", animation: "wave" },
      styleOverrides: { root: { background: C.line, borderRadius: RADIUS } },
    },
    MuiListItemButton: { styleOverrides: { root: { "&:hover": { background: "transparent" } } } },
  },
})
