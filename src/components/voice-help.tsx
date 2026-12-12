"use client"

import Box from "@mui/material/Box"
import { useSyncExternalStore } from "react"
import {
  type Browser,
  browserTip,
  detectBrowser,
  detectPlatform,
  type Platform,
  PLATFORM_NAMES,
  voiceSteps,
} from "@/lib/voice-help"
import { C, labelSx } from "@/theme"
import { noSubscribe } from "./links"

// Read once after hydration: the static HTML can't know the device.
const readDevice = (): { platform: Platform | null; browser: Browser } => {
  const nav = navigator as Navigator & { brave?: unknown }
  return {
    platform: detectPlatform(nav.userAgent, nav.maxTouchPoints),
    browser: detectBrowser(nav.userAgent, !!nav.brave),
  }
}
let device: ReturnType<typeof readDevice> | null = null
const getDevice = () => (device ??= readDevice())

function Steps({ steps }: { steps: string[] }) {
  return (
    <Box component="ol" sx={{ m: 0, pl: 2.5, display: "grid", gap: 1 }}>
      {steps.map((s) => (
        <li key={s}>{s}</li>
      ))}
    </Box>
  )
}

interface VoiceHelpProps {
  /** The language's English name, e.g. Spanish. */
  language: string
}

/** How to add a voice for `language`: this device's steps first, every other device folded below. */
export function VoiceHelp({ language }: VoiceHelpProps) {
  const found = useSyncExternalStore(noSubscribe, getDevice, () => null)
  const platform = found?.platform ?? null
  const tip = found ? browserTip(found.browser, platform) : null
  const others = (Object.keys(PLATFORM_NAMES) as Platform[]).filter((p) => p !== platform)

  return (
    <Box id="voice" sx={{ width: "100%", scrollMarginTop: 80 }}>
      {tip && (
        <Box component="p" sx={{ m: "0 0 16px", p: 1.5, borderRadius: "12px", bgcolor: C.tintSoft, fontSize: 15 }}>
          {tip}
        </Box>
      )}
      {platform && (
        <>
          <Box sx={{ ...labelSx, mb: 1 }}>
            Add a {language} voice on {PLATFORM_NAMES[platform] === "Mac" ? "your Mac" : PLATFORM_NAMES[platform]}
          </Box>
          <Steps steps={voiceSteps(platform, language)} />
        </>
      )}
      <Box sx={{ mt: platform ? 2.5 : 0, borderTop: platform ? `1px solid ${C.line}` : 0 }}>
        {!platform && <Box sx={{ ...labelSx, mb: 1 }}>Add a {language} voice</Box>}
        {others.map((p) => (
          <Box
            component="details"
            key={p}
            sx={{
              borderBottom: `1px solid ${C.line}`,
              "& summary": { cursor: "pointer", py: 1.25, fontWeight: 500, listStylePosition: "inside" },
              "&[open] summary": { color: C.accent },
            }}
          >
            <summary>{PLATFORM_NAMES[p]}</summary>
            <Box sx={{ pb: 1.5 }}>
              <Steps steps={voiceSteps(p, language)} />
            </Box>
          </Box>
        ))}
      </Box>
    </Box>
  )
}
