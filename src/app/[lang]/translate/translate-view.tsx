"use client"

import Box from "@mui/material/Box"
import IconButton from "@mui/material/IconButton"
import InputBase from "@mui/material/InputBase"
import Paper from "@mui/material/Paper"
import SvgIcon from "@mui/material/SvgIcon"
import Tooltip from "@mui/material/Tooltip"
import Typography from "@mui/material/Typography"
import { useEffect, useRef, useState, useSyncExternalStore, useTransition } from "react"
import { COLORS } from "@/components/example-list"
import { noSubscribe } from "@/components/links"
import { SpeakButton } from "@/components/speak-button"
import { getLanguage } from "@/lib/languages"
import { C, labelSx } from "@/theme"
import { translate, type TranslateResult } from "./actions"

// Same cap as the server action.
const MAX_CHARS = 1000
// Translate once typing pauses (like Apple's Translate), not on every key.
const PAUSE_MS = 800

// Web Speech API recognition: Chrome, Edge and Safari (prefixed); not in TypeScript's DOM types, and not in Firefox.
interface Recognition {
  lang: string
  interimResults: boolean
  onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void
  onerror: (e: { error: string }) => void
  onend: () => void
  start: () => void
  stop: () => void
}
type RecognitionCtor = new () => Recognition
const getRecognition = (): RecognitionCtor | undefined => {
  const w = window as unknown as { SpeechRecognition?: RecognitionCtor; webkitSpeechRecognition?: RecognitionCtor }
  // Brave has the API but blocks the Google service behind it, so it always fails with a "network" error.
  if ((navigator as Navigator & { brave?: unknown }).brave) return undefined
  return w.SpeechRecognition ?? w.webkitSpeechRecognition
}

/** What went wrong with speech input, in plain words (error codes from the Web Speech API). */
function micErrorMessage(code: string): string {
  switch (code) {
    case "not-allowed":
    case "service-not-allowed":
      return "Microphone access is blocked for this site. Allow it in your browser's site settings and try again."
    case "audio-capture":
      return "No microphone was found."
    case "no-speech":
      return "Didn't hear anything. Try again and speak after the mic turns dark."
    case "network":
      return "Speech input isn't working in this browser right now. Chrome supports it best."
    case "language-not-supported":
      return "This browser can't listen in that language."
    default:
      return "Didn't catch that. Try again."
  }
}

const bigTextSx = { fontSize: { xs: 24, md: 28 }, fontWeight: 600, lineHeight: 1.35 } as const

interface TranslateViewProps {
  lang: string
}

/**
 * One card, two halves (after Apple's Translate): what you write on top (left on wide screens), the translation
 * below (right), a swap button on the seam. English ⇄ the page's language; translates when you pause typing.
 */
export function TranslateView({ lang }: TranslateViewProps) {
  const language = getLanguage(lang)
  const [from, setFrom] = useState<"en" | "lang">("en")
  const [text, setText] = useState("")
  const [result, setResult] = useState<(TranslateResult & { for: string }) | null>(null)
  const [micError, setMicError] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()
  const [listening, setListening] = useState(false)
  const [copied, setCopied] = useState(false)
  const [micBroken, setMicBroken] = useState(false)
  const recognition = useRef<Recognition | null>(null)
  // Only the browser knows whether speech recognition exists; the static HTML leaves the mic out.
  const SpeechRec = useSyncExternalStore(noSubscribe, getRecognition, () => undefined)

  const source = from === "en" ? { name: "English", code: "en" } : { name: language.name, code: lang }
  const target = from === "en" ? { name: language.name, code: lang } : { name: "English", code: "en" }

  const run = (input: string, direction = from) => {
    const q = input.trim()
    if (!q) return setResult(null)
    startTransition(async () => setResult({ ...(await translate(q, lang, direction)), for: `${direction}:${q}` }))
  }

  // Translate when typing pauses.
  useEffect(() => {
    if (listening) return
    const t = setTimeout(() => run(text), PAUSE_MS)
    return () => clearTimeout(t)
    // run is rebuilt every render; text, direction and the mic say when to translate.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, from, listening])

  const swap = () => {
    // The translation becomes the text to translate back, as in Apple's Translate.
    const next = from === "en" ? "lang" : "en"
    if (result && "text" in result) setText(result.text)
    setFrom(next)
  }

  const clear = () => {
    setText("")
    setResult(null)
  }

  const copy = async () => {
    if (!result || !("text" in result)) return
    try {
      await navigator.clipboard.writeText(result.text)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      // Clipboard blocked: nothing to do.
    }
  }

  const toggleMic = () => {
    if (listening) return recognition.current?.stop()
    if (!SpeechRec) return
    const rec = new SpeechRec()
    rec.lang = from === "en" ? "en-US" : language.ttsLocales[0]
    rec.interimResults = true
    let heard = ""
    rec.onresult = (e) => {
      heard = Array.from(e.results, (r) => r[0]?.transcript ?? "").join("")
      setText(heard.slice(0, MAX_CHARS))
    }
    rec.onerror = (e) => {
      setMicError(micErrorMessage(e.error))
      // The speech service itself is unreachable: hide the mic rather than offer a button that can't work.
      if (e.error === "network") setMicBroken(true)
    }
    rec.onend = () => setListening(false)
    recognition.current = rec
    setMicError(null)
    setListening(true)
    try {
      rec.start()
    } catch {
      setListening(false)
      setMicError(micErrorMessage(""))
    }
  }

  const current = result && result.for === `${from}:${text.trim()}` ? result : null
  const half = { flex: 1, minWidth: 0, p: { xs: 2.5, md: 3.5 }, display: "flex", flexDirection: "column" } as const

  return (
    <>
      <Typography variant="h1" sx={{ mt: { xs: 3, sm: 5 }, mb: 3 }}>
        Translate
      </Typography>

      <Paper
        variant="outlined"
        sx={{
          position: "relative",
          display: "flex",
          flexDirection: { xs: "column", md: "row" },
          minHeight: { md: 340 },
          overflow: "visible",
        }}
      >
        {/* What you write. */}
        <Box sx={half}>
          <Box sx={{ ...labelSx, mb: 1 }}>{source.name}</Box>
          <InputBase
            multiline
            minRows={3}
            value={text}
            onChange={(e) => setText(e.target.value.slice(0, MAX_CHARS))}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault()
                run(text)
              }
            }}
            placeholder={`Type in ${source.name}`}
            inputProps={{ "aria-label": `Text in ${source.name}`, lang: source.code, maxLength: MAX_CHARS }}
            sx={{
              ...bigTextSx,
              flex: 1,
              alignItems: "flex-start",
              "& textarea::placeholder": { color: C.muted, opacity: 0.6 },
            }}
          />
          <Box sx={{ display: "flex", alignItems: "center", gap: 1, mt: 2 }}>
            {SpeechRec && !micBroken && (
              <IconButton
                onClick={toggleMic}
                aria-pressed={listening}
                aria-label={listening ? "Stop listening" : `Speak in ${source.name}`}
                title={listening ? "Stop listening" : `Speak in ${source.name}`}
                sx={{
                  width: 44,
                  height: 44,
                  color: listening ? C.onPrimary : C.ink,
                  bgcolor: listening ? C.primary : C.bg,
                  "&:hover": { bgcolor: listening ? C.primary : C.line },
                }}
              >
                <Icon d="M9 5a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0zM5 11a7 7 0 0 0 14 0M12 18v3" />
              </IconButton>
            )}
            {listening && (
              <Box component="span" sx={{ fontSize: 14, color: C.muted }}>
                Listening…
              </Box>
            )}
            <Box component="span" sx={{ ml: "auto", fontSize: 13, color: C.muted }}>
              {text.length > MAX_CHARS * 0.8 && `${text.length} / ${MAX_CHARS}`}
            </Box>
            {text && (
              <IconButton onClick={clear} aria-label="Clear" title="Clear" sx={{ color: C.muted }}>
                <Icon d="M6 6l12 12M18 6 6 18" />
              </IconButton>
            )}
          </Box>
        </Box>

        {/* The seam, with the swap button sitting on it. */}
        <Box
          sx={{
            position: "relative",
            flexShrink: 0,
            bgcolor: C.line,
            height: { xs: "1px", md: "auto" },
            width: { xs: "auto", md: "1px" },
            mx: { xs: 2.5, md: 0 },
            my: { xs: 0, md: 3 },
          }}
        >
          <IconButton
            onClick={swap}
            aria-label={`Swap: translate from ${target.name} to ${source.name}`}
            title="Swap languages"
            sx={{
              position: "absolute",
              top: "50%",
              left: "50%",
              transform: "translate(-50%, -50%)",
              width: 44,
              height: 44,
              bgcolor: C.surface,
              border: `1px solid ${C.line}`,
              color: C.accent,
              transition: "transform .25s ease",
              "&:hover": { bgcolor: C.tintSoft },
              "&:active": { transform: "translate(-50%, -50%) rotate(180deg)" },
            }}
          >
            {/* Up/down arrows when the halves are stacked, left/right when side by side. */}
            <Box sx={{ display: { xs: "flex", md: "none" } }}>
              <Icon d="M8 4v16m0 0-3-3m3 3 3-3M16 20V4m0 0-3 3m3-3 3 3" />
            </Box>
            <Box sx={{ display: { xs: "none", md: "flex" } }}>
              <Icon d="M4 8h16m0 0-3-3m3 3-3 3M20 16H4m0 0 3-3m-3 3 3 3" />
            </Box>
          </IconButton>
        </Box>

        {/* The translation. */}
        <Box sx={half} aria-live="polite">
          <Box sx={{ ...labelSx, mb: 1, color: C.accent }}>{target.name}</Box>
          <Box sx={{ flex: 1, minHeight: { xs: 96, md: 0 } }}>
            {current && "error" in current ? (
              <Box component="p" role="alert" sx={{ m: 0, color: C.danger }}>
                {current.error}
              </Box>
            ) : current && "text" in current ? (
              <GlossedText text={current.text} words={current.words} lang={target.code} />
            ) : (
              <Box component="p" sx={{ ...bigTextSx, m: 0, color: C.accent, opacity: pending ? 0.5 : 0.35 }}>
                {pending ? "Translating…" : "Translation"}
              </Box>
            )}
          </Box>
          {current && "text" in current && (
            <Box sx={{ display: "flex", alignItems: "center", gap: 1, mt: 2 }}>
              <SpeakButton text={current.text} />
              <IconButton
                onClick={() => void copy()}
                aria-label={copied ? "Copied" : "Copy translation"}
                title={copied ? "Copied" : "Copy"}
                sx={{ ml: "auto", color: copied ? C.green : C.muted }}
              >
                <Icon d={copied ? "M5 12l5 5L19 7" : "M9 9h10v10H9zM5 15V5h10"} />
              </IconButton>
            </Box>
          )}
        </Box>
      </Paper>

      {micError && (
        <Box component="p" role="alert" sx={{ color: C.danger, fontSize: 15 }}>
          {micError}
        </Box>
      )}
      {current && "text" in current && Object.keys(current.words).length > 0 && (
        <Typography variant="body2" sx={{ mt: 2 }}>
          Hover over or tap a word of the translation to see what it means.
        </Typography>
      )}
    </>
  )
}

interface GlossedTextProps {
  text: string
  words: Record<string, string>
  lang: string
}

/** The translation with each word's meaning in a tooltip; a word lights up only while hovered or focused. */
function GlossedText({ text, words, lang }: GlossedTextProps) {
  // Odd entries are letter runs (the tokens the server glossed); even entries are spaces and punctuation.
  const parts = text.split(/(\p{L}+)/u)
  let color = 0
  return (
    <Box component="p" lang={lang} sx={{ ...bigTextSx, m: 0, color: C.accent }}>
      {parts.map((part, k) => {
        const meaning = k % 2 ? words[part.toLowerCase()] : undefined
        if (!meaning) return part
        const c = COLORS[color++ % COLORS.length]!
        return (
          <Tooltip key={k} title={meaning} arrow enterTouchDelay={0} leaveTouchDelay={4000}>
            <Box
              component="span"
              tabIndex={0}
              sx={{
                px: "3px",
                mx: "-3px",
                borderRadius: "6px",
                cursor: "pointer",
                boxDecorationBreak: "clone",
                transition: "background-color 120ms",
                "&:hover, &:focus-visible": { bgcolor: c.bg, color: c.fg, outline: "none" },
              }}
            >
              {part}
            </Box>
          </Tooltip>
        )
      })}
    </Box>
  )
}

function Icon({ d }: { d: string }) {
  return (
    <SvgIcon
      sx={{
        fontSize: 22,
        fill: "none",
        stroke: "currentColor",
        strokeWidth: 2,
        strokeLinecap: "round",
        strokeLinejoin: "round",
      }}
    >
      <path d={d} />
    </SvgIcon>
  )
}
