"use client"

import Box from "@mui/material/Box"
import Link from "@mui/material/Link"
import Paper from "@mui/material/Paper"
import Skeleton from "@mui/material/Skeleton"
import Typography from "@mui/material/Typography"
import NextLink from "next/link"
import { useSearchParams } from "next/navigation"
import { useEffect, useState } from "react"
import { WordsBackLink } from "@/components/links"
import { SpeakButton } from "@/components/speak-button"
import { termHref } from "@/components/word-card"
import { getLanguage } from "@/lib/languages"
import { lookupOnline, type OnlineEntry } from "@/lib/lookup"
import { fold } from "@/lib/search"
import { useIndex } from "@/hooks/use-index"
import { C, labelSx } from "@/theme"
import { translateWord } from "../translate/actions"

interface Result {
  query: string
  /** Wiktionary's entries for the query as a word of the language. */
  entries: OnlineEntry[]
  /** The query read as English and translated (house → casa), when that gives a different word. */
  translation?: string
  error?: boolean
}

interface OnlineResultsProps {
  lang: string
  query: string
}

/**
 * Looks a word up outside the word bank: as a word of the language on Wiktionary, and as English through the
 * translator (both at once; whichever finds something shows).
 */
export function OnlineResults({ lang, query }: OnlineResultsProps) {
  const language = getLanguage(lang)
  const { index } = useIndex(lang)
  const [result, setResult] = useState<Result | null>(null)

  useEffect(() => {
    let live = true
    const q = query.trim()
    if (!q) return
    void Promise.allSettled([lookupOnline(q, lang), translateWord(q, lang)]).then(([defs, tr]) => {
      if (!live) return
      const entries = defs.status === "fulfilled" ? defs.value : []
      const t = tr.status === "fulfilled" && "text" in tr.value ? tr.value.text : undefined
      setResult({
        query: q,
        entries,
        translation: t && fold(t) !== fold(q) ? t : undefined,
        error: defs.status === "rejected" && !t,
      })
    })
    return () => {
      live = false
    }
  }, [lang, query])

  if (!query.trim()) return null
  if (result?.query !== query.trim()) return <Skeleton sx={{ minHeight: 160 }} />
  const byLemma = new Map(index?.map((w) => [w.lemma, w]))

  if (result.error)
    return (
      <Box sx={{ color: C.muted }}>Couldn&apos;t reach the online dictionary. Check your connection and try again.</Box>
    )
  if (!result.entries.length && !result.translation)
    return (
      <Box sx={{ color: C.muted }}>
        No {language.name} word “{result.query}” found online either.{" "}
        <Link component={NextLink} href={`/${lang}/translate/`}>
          Try the translator
        </Link>{" "}
        for phrases and sentences.
      </Box>
    )

  return (
    <Box sx={{ display: "grid", gap: 2 }}>
      {result.translation && (
        <Paper variant="outlined" sx={{ p: 2.5 }}>
          <Box sx={{ ...labelSx, mb: 1 }}>From English</Box>
          <Box sx={{ display: "flex", flexWrap: "wrap", alignItems: "baseline", gap: 1.5 }}>
            <Box component="span" sx={{ color: C.muted }}>
              {result.query} →
            </Box>
            <Link
              component={NextLink}
              href={termHref(lang, result.translation, byLemma)}
              lang={lang}
              sx={{ fontFamily: "var(--font-display), Georgia, serif", fontSize: 30, fontWeight: 600 }}
            >
              {result.translation}
            </Link>
            <SpeakButton text={result.translation} size="sm" />
          </Box>
          <Typography variant="body2" sx={{ mt: 1 }}>
            {byLemma.has(result.translation) ? "In the word bank: open it for its full entry." : "Machine translation."}
          </Typography>
        </Paper>
      )}
      {result.entries.length > 0 && (
        <Paper variant="outlined" sx={{ p: { xs: 2.5, sm: 3 } }}>
          <Box sx={{ ...labelSx, mb: 1 }}>{language.name} dictionary · Wiktionary</Box>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 1 }}>
            <Typography variant="h2" component="p" lang={lang} sx={{ fontSize: 36 }}>
              {result.query}
            </Typography>
            <SpeakButton text={result.query} size="sm" />
          </Box>
          {result.entries.map((e, i) => (
            <Box component="section" key={`${e.pos}-${i}`} sx={{ mt: 2 }}>
              <Box sx={{ fontStyle: "italic", color: C.muted, mb: 0.5 }}>{e.pos.toLowerCase()}</Box>
              <Box component="ol" sx={{ m: 0, pl: 2.75, "& li + li": { mt: 0.75 } }}>
                {e.senses.map((s, j) => (
                  <li key={j}>
                    {s.definition}
                    {s.examples.map((x) => (
                      <Box key={x} lang={lang} sx={{ color: C.muted, fontSize: 15, mt: 0.25 }}>
                        {x}
                      </Box>
                    ))}
                  </li>
                ))}
              </Box>
            </Box>
          ))}
          <Typography variant="body2" sx={{ mt: 2 }}>
            <Link
              href={`https://en.wiktionary.org/wiki/${encodeURIComponent(result.query)}#${language.name}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              Full entry on Wiktionary
            </Link>{" "}
            · CC BY-SA
          </Typography>
        </Paper>
      )}
    </Box>
  )
}

interface LookupViewProps {
  lang: string
}

/** /es/lookup/?q=desvelo: a word outside the 5,000 in the word bank. */
export function LookupView({ lang }: LookupViewProps) {
  const q = useSearchParams().get("q") ?? ""
  useEffect(() => {
    if (q) document.title = `${q} · Wordly`
  }, [q])
  return (
    <>
      <Box component="p" sx={{ mt: 3, mb: 2 }}>
        <WordsBackLink lang={lang} />
      </Box>
      <OnlineResults lang={lang} query={q} />
    </>
  )
}
