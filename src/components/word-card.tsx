"use client"

import Box from "@mui/material/Box"
import Link from "@mui/material/Link"
import Paper from "@mui/material/Paper"
import Typography from "@mui/material/Typography"
import NextLink from "next/link"
import { articlePrefix, getLanguage, POS_LABELS } from "@/lib/languages"
import { similarMeaning } from "@/lib/search"
import type { IndexEntry, Word } from "@/lib/types"
import { wordHref } from "@/lib/words"
import { useIndex } from "@/hooks/use-index"
import { C, labelSx, numSx } from "@/theme"
import { ConjugationTable } from "./conjugation-table"
import { ExampleList } from "./example-list"
import { Flag } from "./flag"
import { FormsTable } from "./forms-table"
import { SpeakButton } from "./speak-button"
import { useSpeech } from "./speech-provider"

export const GENDER_LABEL = { m: "masculine", f: "feminine", n: "neuter", mf: "masculine or feminine" } as const

interface SectionProps {
  title: string
  children: React.ReactNode
}

function Section({ title, children }: SectionProps) {
  return (
    <Box component="section" sx={{ borderTop: `1px solid ${C.line}`, mt: 3, pt: 2.5 }}>
      <Typography component="h2" sx={{ ...labelSx, mb: 1.5 }}>
        {title}
      </Typography>
      {children}
    </Box>
  )
}

/** Where a thesaurus word goes: its page when it's in the list, else an online lookup. */
export const termHref = (lang: string, term: string, byLemma: Map<string, IndexEntry>) => {
  const w = byLemma.get(term)
  return w ? wordHref(lang, w.id) : `/${lang}/lookup/?q=${encodeURIComponent(term)}`
}

interface TermChipsProps {
  lang: string
  terms: { term: string; note?: string }[]
  byLemma: Map<string, IndexEntry>
}

/** Words as tappable pills, with an optional short meaning under each (like Speak's "Similar words"). */
export function TermChips({ lang, terms, byLemma }: TermChipsProps) {
  return (
    <Box component="ul" sx={{ listStyle: "none", m: 0, p: 0, display: "flex", flexWrap: "wrap", gap: 1 }}>
      {terms.map(({ term, note }) => {
        const inList = byLemma.has(term)
        return (
          <li key={term}>
            <Box
              component={NextLink}
              href={termHref(lang, term, byLemma)}
              lang={lang}
              sx={{
                display: "inline-flex",
                flexDirection: "column",
                px: 1.75,
                py: note ? 0.75 : 0.6,
                borderRadius: note ? "14px" : 999,
                border: `1px solid ${inList ? C.lineStrong : C.line}`,
                bgcolor: C.surface,
                color: C.ink,
                textDecoration: "none",
                fontSize: 15,
                fontWeight: 500,
                lineHeight: 1.3,
                "&:hover": { borderColor: C.accent, color: C.accent },
              }}
              title={inList ? undefined : "Look up online"}
            >
              {term}
              {note && (
                <Box component="span" lang="en" sx={{ fontSize: 13, fontWeight: 400, color: C.muted }}>
                  {note}
                </Box>
              )}
            </Box>
          </li>
        )
      })}
    </Box>
  )
}

interface WordCardProps {
  word: Word
  lang: string
}

/** One dictionary entry: meanings, thesaurus, forms, conjugation, real sentences and the word's origin. */
export function WordCard({ word, lang }: WordCardProps) {
  const language = getLanguage(lang)
  const { available } = useSpeech()
  const { index } = useIndex(lang)
  const byLemma = new Map(index?.map((w) => [w.lemma, w]))
  // "el ", "der ", "l'": the article as written in front of this noun.
  const article = articlePrefix(language, word.lemma, word.gender)
  const self = byLemma.get(word.lemma)
  const thesaurus = new Set([...(word.synonyms ?? []), ...(word.antonyms ?? [])])
  const similar =
    index && self ? similarMeaning(index, self).filter((w) => !thesaurus.has(w.lemma) && w.lemma !== word.lemma) : []
  const withNote = (terms: string[] = []) => terms.map((term) => ({ term, note: byLemma.get(term)?.gloss }))

  return (
    <Paper component="article" variant="outlined" sx={{ p: { xs: 2.5, sm: 4 } }}>
      <Box component="header">
        <Box
          sx={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            gap: "4px 8px",
            fontSize: 14,
            color: C.muted,
            mb: 1,
          }}
        >
          <Flag country={language.country} height={14} />
          <span>{language.name}</span>
          <span>· {POS_LABELS[word.pos]}</span>
          {word.gender && <span>· {GENDER_LABEL[word.gender]}</span>}
          {word.aspect && (
            <span>
              · {word.aspect}
              {word.aspectPartner && (
                <>
                  {" "}
                  (pair:{" "}
                  <Link component={NextLink} href={termHref(lang, word.aspectPartner, byLemma)} lang={lang}>
                    {word.aspectPartner}
                  </Link>
                  )
                </>
              )}
            </span>
          )}
          <Box component="span" sx={numSx} title="Rank among the most spoken words">
            · #{word.rank} most common
          </Box>
        </Box>
        <Typography
          component="h1"
          variant="h1"
          lang={lang}
          sx={{ fontSize: "clamp(44px, 10vw, 68px)", overflowWrap: "break-word", lineHeight: 1.05 }}
        >
          {article && (
            <Box component="span" sx={{ fontWeight: 400, color: C.muted }}>
              {article}
            </Box>
          )}
          {word.lemma}
        </Typography>
        <Box sx={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 1.5, mt: 1.5 }}>
          {word.ipa && (
            <Box
              component="span"
              sx={{ px: 1.5, py: 0.5, borderRadius: 999, bgcolor: C.bg, border: `1px solid ${C.line}`, fontSize: 15 }}
            >
              {word.ipa}
            </Box>
          )}
          <SpeakButton text={`${article}${word.lemma}`} audio={word.audio} size="md" />
        </Box>
      </Box>

      <Section title="Meaning">
        <Box component="ol" sx={{ m: 0, pl: 2.75, fontSize: 18, "& li + li": { mt: 0.75 } }}>
          {word.glosses.map((g) => (
            <li key={g}>{g}</li>
          ))}
        </Box>
      </Section>

      {!!word.synonyms?.length && (
        <Section title="Synonyms">
          <TermChips lang={lang} terms={withNote(word.synonyms)} byLemma={byLemma} />
        </Section>
      )}
      {!!word.antonyms?.length && (
        <Section title="Opposites">
          <TermChips lang={lang} terms={withNote(word.antonyms)} byLemma={byLemma} />
        </Section>
      )}
      {similar.length > 0 && (
        <Section title="Words with a similar meaning">
          <TermChips lang={lang} terms={withNote(similar.map((w) => w.lemma))} byLemma={byLemma} />
        </Section>
      )}

      {word.forms && (
        <Section title="Forms">
          <FormsTable word={word} lang={lang} />
        </Section>
      )}

      {(word.conjugation || word.nonFinite) && (
        <Section title="Conjugation">
          <ConjugationTable word={word} lang={lang} />
        </Section>
      )}

      <Section title="In real sentences">
        <ExampleList key={word.id} word={word} lang={lang} />
      </Section>

      {!!word.related?.length && (
        <Section title="Related words and phrases">
          <TermChips lang={lang} terms={word.related.map((term) => ({ term }))} byLemma={byLemma} />
        </Section>
      )}

      {word.etymology && (
        <Section title="Origin">
          <Box component="p" sx={{ m: 0, maxWidth: "65ch" }}>
            {word.etymology}
          </Box>
        </Section>
      )}

      <Box
        component="footer"
        sx={{
          borderTop: `1px solid ${C.line}`,
          mt: 3,
          pt: 2,
          fontSize: 14,
          color: C.muted,
          display: "flex",
          gap: 2,
          flexWrap: "wrap",
        }}
      >
        <Link component={NextLink} href={`/${lang}/translate/`}>
          Translate a sentence
        </Link>
        <Link href={`https://en.wiktionary.org/wiki/${encodeURIComponent(word.lemma)}#${language.name}`}>
          Full entry on Wiktionary
        </Link>
      </Box>
      {available === false && (
        <Typography variant="body2" sx={{ mt: 2 }}>
          Words without a native recording use your browser&apos;s {language.name} voice, and none is installed. Add one
          in your system&apos;s speech settings.
        </Typography>
      )}
    </Paper>
  )
}
