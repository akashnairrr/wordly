"use client"

import Box from "@mui/material/Box"
import Button from "@mui/material/Button"
import ButtonBase from "@mui/material/ButtonBase"
import Link from "@mui/material/Link"
import Paper from "@mui/material/Paper"
import Skeleton from "@mui/material/Skeleton"
import Typography from "@mui/material/Typography"
import NextLink from "next/link"
import { useEffect, useState } from "react"
import { Flag } from "@/components/flag"
import { SpeakButton } from "@/components/speak-button"
import { SpeechProvider } from "@/components/speech-provider"
import { GENDER_LABEL, TermChips } from "@/components/word-card"
import { DAILY_COUNT, type DailyMark } from "@/lib/daily"
import { isCrude } from "@/lib/sensitive"
import { fetchWord } from "@/lib/data"
import { articlePrefix, getLanguage, POS_LABELS } from "@/lib/languages"
import type { Word } from "@/lib/types"
import { wordHref } from "@/lib/words"
import { useDaily } from "@/hooks/use-daily"
import { useIndex } from "@/hooks/use-index"
import { useChosenLanguage } from "@/hooks/use-language"
import { LanguageSelect } from "@/components/language-select"
import { C, displayFontSx, labelSx, numSx } from "@/theme"

interface DailyPick {
  lang: string
  id: string
}
const pickKey = (p: DailyPick) => `${p.lang}:${p.id}`

/** Today's words, loaded together once the picks are known. */
function useWords(picks: DailyPick[]): Record<string, Word> {
  const [words, setWords] = useState<Record<string, Word>>({})
  const keys = picks.map(pickKey).join(",")
  useEffect(() => {
    let live = true
    Promise.all(picks.map((p) => fetchWord(p.lang, p.id).then((w) => [pickKey(p), w] as const))).then(
      (loaded) => live && setWords(Object.fromEntries(loaded)),
      () => {
        // A missing word just shows as loading; the rest still work.
      }
    )
    return () => {
      live = false
    }
    // picks is rebuilt on every render; its keys say when it really changed.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [keys])
  return words
}

interface DailyCardProps {
  pick: DailyPick
  word?: Word
  mark?: DailyMark
  onMark: (m: DailyMark | null) => void
}

/** One word, front and centre: the essentials, then Got it / Skip. */
function DailyCard({ pick, word, mark, onMark }: DailyCardProps) {
  const language = getLanguage(pick.lang)
  const { index } = useIndex(pick.lang)
  if (!word) return <Skeleton sx={{ minHeight: 420 }} />
  const byLemma = new Map(index?.map((w) => [w.lemma, w]))
  const article = articlePrefix(language, word.lemma, word.gender)
  const example = word.examples[0]
  const synonyms = word.synonyms?.slice(0, 4) ?? []

  return (
    <Paper variant="outlined" component="article" sx={{ p: { xs: 3, sm: 5 }, textAlign: "center" }}>
      <Box
        sx={{
          display: "inline-flex",
          alignItems: "center",
          gap: 1,
          px: 1.5,
          py: 0.5,
          borderRadius: 999,
          bgcolor: C.bg,
          fontSize: 14,
          color: C.muted,
        }}
      >
        <Flag country={language.country} height={14} />
        {language.name} · {POS_LABELS[word.pos].toLowerCase()}
        {word.gender && ` · ${GENDER_LABEL[word.gender]}`}
      </Box>
      <Typography
        component="h2"
        lang={pick.lang}
        sx={{
          ...displayFontSx,
          fontSize: "clamp(48px, 12vw, 76px)",
          lineHeight: 1.05,
          mt: 2.5,
          overflowWrap: "break-word",
        }}
      >
        {article && (
          <Box component="span" sx={{ fontWeight: 400, color: C.muted }}>
            {article}
          </Box>
        )}
        {word.lemma}
      </Typography>
      <Box
        sx={{ display: "flex", justifyContent: "center", alignItems: "center", flexWrap: "wrap", gap: 1.5, mt: 1.5 }}
      >
        {word.ipa && (
          <Box
            component="span"
            sx={{ px: 1.5, py: 0.5, borderRadius: 999, border: `1px solid ${C.line}`, fontSize: 15 }}
          >
            {word.ipa}
          </Box>
        )}
        <SpeakButton text={`${article}${word.lemma}`} audio={word.audio} size="sm" />
      </Box>
      <Box component="p" sx={{ fontSize: 20, mt: 3, mb: 0, maxWidth: "36ch", mx: "auto" }}>
        {/* A crude slang meaning further down the list (leche: "milk; cum") stays on the full entry, not here. */}
        {word.glosses
          .filter((g, i) => i === 0 || !isCrude(g))
          .slice(0, 3)
          .join("; ")}
      </Box>

      {example && (
        <Box sx={{ mt: 3, mx: "auto", maxWidth: 520, p: 2, borderRadius: "14px", bgcolor: C.bg, textAlign: "left" }}>
          <Box sx={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 1.5 }}>
            <Box component="p" lang={pick.lang} sx={{ m: 0, fontSize: 17, fontWeight: 500 }}>
              {example.text}
            </Box>
            <SpeakButton text={example.text} audio={example.audio} size="sm" />
          </Box>
          <Box sx={{ color: C.muted, fontSize: 15, mt: 0.5 }}>{example.en}</Box>
        </Box>
      )}

      {synonyms.length > 0 && (
        <Box sx={{ mt: 3, display: "flex", flexDirection: "column", alignItems: "center", gap: 1 }}>
          <Box sx={labelSx}>Synonyms</Box>
          <TermChips lang={pick.lang} terms={synonyms.map((term) => ({ term }))} byLemma={byLemma} />
        </Box>
      )}

      <Box sx={{ mt: 4, display: "flex", justifyContent: "center", flexWrap: "wrap", gap: 1.5 }}>
        {mark ? (
          <>
            <Box sx={{ alignSelf: "center", fontWeight: 600, color: mark === "got" ? C.green : C.muted }}>
              {mark === "got" ? "✓ Studied. It won't come back." : "Skipped. It may come back another day."}
            </Box>
            <Button variant="text" onClick={() => onMark(null)}>
              Undo
            </Button>
          </>
        ) : (
          <>
            <Button variant="outlined" onClick={() => onMark("skipped")} sx={{ minWidth: 120 }}>
              Skip
            </Button>
            <Button onClick={() => onMark("got")} sx={{ minWidth: 160 }}>
              Got it
            </Button>
          </>
        )}
      </Box>
      <Box sx={{ mt: 2.5, fontSize: 14 }}>
        <Link component={NextLink} href={wordHref(pick.lang, pick.id)}>
          Open the full entry
        </Link>
      </Box>
    </Paper>
  )
}

/** /daily/: five random words a day in the language picked last, Got it / Skip each. */
export function DailyView() {
  const [lang, choose] = useChosenLanguage()
  const { state, ready, ids, marks: byId, mark } = useDaily(lang)
  const picks = lang ? ids.map((id) => ({ lang, id })) : []
  const words = useWords(picks)
  const [focus, setFocus] = useState<number | null>(null)

  if (state && !lang)
    return (
      <Box sx={{ mt: { xs: 6, sm: 10 }, textAlign: "center" }}>
        <Typography variant="h1">Five new words a day</Typography>
        <Box component="p" sx={{ color: C.muted, maxWidth: "40ch", mx: "auto", mb: 3 }}>
          Pick a language and you&apos;ll get five words in it every day. Words you know never come back.
        </Box>
        <LanguageSelect value="" onChange={choose} sx={{ minWidth: 260 }} />
      </Box>
    )
  if (!state || !ready) return <Skeleton sx={{ mt: 4, minHeight: 520 }} />
  if (!picks.length)
    return (
      <Box component="p" sx={{ mt: 6, color: C.muted, textAlign: "center" }}>
        You&apos;ve studied every word in this language. Impressive.
      </Box>
    )

  const marks = Object.fromEntries(Object.entries(byId).map(([id, m]) => [`${lang}:${id}`, m]))
  const done = picks.filter((p) => marks[pickKey(p)]).length
  // The first word without a mark, unless one was chosen in the strip.
  const firstOpen = picks.findIndex((p) => !marks[pickKey(p)])
  const i = focus ?? (firstOpen === -1 ? null : firstOpen)
  const today = new Date().toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" })

  const onMark = (p: DailyPick, m: DailyMark | null) => {
    mark(p.id, m)
    // Move on to the next word without a mark; stay put on Undo.
    if (m) setFocus(null)
  }

  return (
    <>
      <Box component="header" sx={{ mt: { xs: 3, sm: 5 }, mb: 3 }}>
        <Box sx={labelSx}>{today}</Box>
        <Typography variant="h1" sx={{ mt: 0.5 }}>
          Today&apos;s {DAILY_COUNT} {getLanguage(lang!).name} words
        </Typography>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mt: 1.5 }}>
          <Box sx={{ flex: "0 1 220px", height: 6, borderRadius: 999, bgcolor: C.line, overflow: "hidden" }}>
            <Box
              sx={{
                height: "100%",
                width: `${(done / picks.length) * 100}%`,
                bgcolor: C.accent,
                transition: "width .3s",
              }}
            />
          </Box>
          <Box component="span" sx={{ ...numSx, fontSize: 14, color: C.muted }}>
            {done} of {picks.length} done · {Object.keys(state.studied).filter((k) => k.startsWith(`${lang}:`)).length}{" "}
            studied so far
          </Box>
        </Box>
      </Box>

      {/* The day's words as a strip, like a contact sheet: tap one to see it. */}
      <Box role="tablist" aria-label="Today's words" sx={{ display: "flex", gap: 1, overflowX: "auto", pb: 1, mb: 2 }}>
        {picks.map((p, n) => {
          const m = marks[pickKey(p)]
          const w = words[pickKey(p)]
          const active = n === i
          return (
            <ButtonBase
              key={pickKey(p)}
              role="tab"
              aria-selected={active}
              onClick={() => setFocus(n)}
              sx={{
                flexShrink: 0,
                gap: 1,
                px: 1.5,
                py: 1,
                borderRadius: "14px",
                border: `1px solid ${active ? C.ink : C.line}`,
                bgcolor: C.surface,
                fontSize: 15,
                fontWeight: 500,
                opacity: m && !active ? 0.65 : 1,
              }}
            >
              <span lang={p.lang}>{w?.lemma ?? "…"}</span>
              {m === "got" && (
                <Box component="span" aria-label="studied" sx={{ color: C.green }}>
                  ✓
                </Box>
              )}
              {m === "skipped" && (
                <Box component="span" aria-label="skipped" sx={{ color: C.muted }}>
                  –
                </Box>
              )}
            </ButtonBase>
          )
        })}
      </Box>

      {i === null ? (
        <Paper variant="outlined" sx={{ p: { xs: 3, sm: 5 }, textAlign: "center" }}>
          <Typography variant="h2">That&apos;s today&apos;s five.</Typography>
          <Box component="p" sx={{ color: C.muted, maxWidth: "44ch", mx: "auto" }}>
            Come back tomorrow for five new words. Words you studied won&apos;t come back, and skipped ones may turn up
            again another day. Tap any word above to see it again.
          </Box>
        </Paper>
      ) : (
        <SpeechProvider lang={picks[i]!.lang} key={pickKey(picks[i]!)}>
          <DailyCard
            pick={picks[i]!}
            word={words[pickKey(picks[i]!)]}
            mark={marks[pickKey(picks[i]!)]}
            onMark={(m) => onMark(picks[i]!, m)}
          />
        </SpeechProvider>
      )}
    </>
  )
}
