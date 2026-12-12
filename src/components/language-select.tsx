"use client"

import Box from "@mui/material/Box"
import MenuItem from "@mui/material/MenuItem"
import Select, { type SelectProps } from "@mui/material/Select"
import { useEffect, useState } from "react"
import { getLanguage, LANGUAGE_LIST } from "@/lib/languages"
import { C, displayFontSx } from "@/theme"
import { Flag } from "./flag"

interface LanguageSelectProps {
  value: string
  onChange: (code: string) => void
  /** "large" for the landing page, "small" for the header (flag only below desktop width). */
  size?: "large" | "small"
  sx?: SelectProps["sx"]
  /** No language picked: cycle through them (the home search) instead of showing an empty picker. */
  rotate?: boolean
  /** Controlled menu, so a page can open it (e.g. Look up with no language picked). */
  open?: boolean
  onOpenChange?: (open: boolean) => void
}

// How long each language shows in the rotating prompt.
const ROTATE_MS = 1800

/** No language picked yet: cycle through them (flag and native name, fading), so it's clear there's a choice. */
function RotatingLanguage({ large }: { large: boolean }) {
  const [i, setI] = useState(0)
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const t = setInterval(() => setI((n) => (n + 1) % LANGUAGE_LIST.length), ROTATE_MS)
    return () => clearInterval(t)
  }, [])
  const l = LANGUAGE_LIST[i]!
  return (
    <Box component="span" sx={{ display: "inline-flex", alignItems: "center", gap: 1 }}>
      <Box
        component="span"
        key={l.code}
        aria-hidden
        sx={{
          display: "inline-flex",
          alignItems: "center",
          gap: 1,
          animation: "wordly-rotate 1.8s ease-in-out both",
          "@keyframes wordly-rotate": {
            "0%": { opacity: 0, transform: "translateY(6px)" },
            "15%, 85%": { opacity: 1, transform: "none" },
            "100%": { opacity: 0, transform: "translateY(-6px)" },
          },
          "@media (prefers-reduced-motion: reduce)": { animation: "none" },
        }}
      >
        <Flag country={l.country} height={large ? 20 : 16} />
        <Box
          component="span"
          lang={l.code}
          sx={{ fontSize: large ? 18 : 14, display: { xs: large ? "inline" : "none", md: "inline" } }}
        >
          {l.nativeName}
        </Box>
      </Box>
      <Box
        component="span"
        sx={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)" }}
      >
        Pick a language
      </Box>
    </Box>
  )
}

/** Dropdown of languages with their flags; native name first, English name alongside in the menu. */
export function LanguageSelect({
  value,
  onChange,
  size = "large",
  sx,
  rotate = false,
  open,
  onOpenChange,
}: LanguageSelectProps) {
  const large = size === "large"
  return (
    <Select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      {...(open !== undefined && {
        open,
        onOpen: () => onOpenChange?.(true),
        onClose: () => onOpenChange?.(false),
      })}
      size={large ? "medium" : "small"}
      inputProps={{ "aria-label": "Language" }}
      // An empty value (landing page, first visit) shows a prompt instead of a language.
      displayEmpty
      renderValue={(code) => {
        if (!code)
          return rotate ? (
            <RotatingLanguage large={large} />
          ) : large ? (
            <Box component="span" sx={{ color: C.muted, fontSize: 20 }}>
              Pick a language
            </Box>
          ) : (
            // The header stays blank until a language is picked.
            <Box
              component="span"
              aria-label="Pick a language"
              sx={{ display: "inline-block", minWidth: { xs: 24, md: 72 } }}
            />
          )
        const l = getLanguage(code)
        return (
          <Box component="span" sx={{ display: "inline-flex", alignItems: "center", gap: large ? 1.5 : 1 }}>
            <Flag country={l.country} height={large ? 24 : 16} />
            <Box
              component="span"
              lang={l.code}
              sx={
                large
                  ? { ...displayFontSx, fontSize: 24, lineHeight: 1.2 }
                  : { fontSize: 14, display: { xs: "none", md: "inline" } }
              }
            >
              {l.nativeName}
            </Box>
          </Box>
        )
      }}
      sx={[
        large
          ? { minHeight: 64 }
          : // Flag-only below desktop width (the header has four links), so keep the padding tight there.
            {
              minHeight: 36,
              borderRadius: 999,
              // !important beats MUI's more specific input padding; without it the name runs under the arrow.
              "& .MuiSelect-select": {
                py: 0.75,
                pl: { xs: 1, md: 1.75 },
                pr: { xs: "8px !important", md: "32px !important" },
              },
              "& .MuiSelect-icon": { display: { xs: "none", md: "block" } },
            },
        // The rotating prompt changes width with each name; a floor keeps the row from jumping.
        !value && rotate && { minWidth: { md: 150 } },
        ...(Array.isArray(sx) ? sx : [sx ?? {}]),
      ]}
    >
      {LANGUAGE_LIST.map((l) => (
        <MenuItem key={l.code} value={l.code} sx={{ gap: 1.5, minWidth: 220 }}>
          <Flag country={l.country} height={20} />
          <Box component="span" lang={l.code} sx={{ fontWeight: 600 }}>
            {l.nativeName}
          </Box>
          <Box component="span" sx={{ ml: "auto", fontSize: 14, color: C.muted }}>
            {l.name}
          </Box>
        </MenuItem>
      ))}
    </Select>
  )
}
