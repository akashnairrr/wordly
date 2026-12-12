// Adds thesaurus data (synonyms, antonyms, related words, word origin) to already-built public/data/<lang>/words.
// Usage: pnpm enrich --lang es   (needs data-raw/<lang>/wiktionary.jsonl.gz, which `pnpm data` downloads)
// Separate from the main pipeline so the word list and examples stay exactly as they are.

import { existsSync, readFileSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import { parseArgs } from "node:util"
import { LANGUAGES } from "../../src/lib/languages"
import { isCrude, mainMeaning } from "../../src/lib/sensitive"
import type { IndexEntry, Word } from "../../src/lib/types"
import { mapPos } from "./normalize"
import { streamEntries, type RawEntry } from "./wiktionary"

const ROOT = join(import.meta.dirname, "../..")
const MAX_SYNONYMS = 12
const MAX_RELATED = 16

type Term = { word?: string }
/** The extra kaikki fields this script reads. */
type ThesaurusEntry = RawEntry & {
  synonyms?: Term[]
  antonyms?: Term[]
  related?: Term[]
  derived?: Term[]
  etymology_text?: string
  senses?: (NonNullable<RawEntry["senses"]>[number] & { synonyms?: Term[]; antonyms?: Term[]; derived?: Term[] })[]
}

export interface Thesaurus {
  synonyms?: string[]
  antonyms?: string[]
  related?: string[]
  etymology?: string
}

/** Unique words, minus the headword and long phrases; words in our list (`known`) first, then Wiktionary's order. */
export function pickTerms(terms: Term[], lemma: string, known: Set<string>, max: number): string[] {
  // Russian entries mark stress (зда́ние); our list spells words without it.
  const words = [...new Set(terms.map((t) => t.word?.replace(/\u0301/g, "").trim() ?? ""))].filter(
    (w) => w && w !== lemma && w.split(" ").length <= 3 && !w.includes(":")
  )
  return [...words.filter((w) => known.has(w)), ...words.filter((w) => !known.has(w))].slice(0, max)
}

/** Wiktionary prefixes the origin with an "Etymology tree" diagram, one ancestor per line; keep only the prose. */
export function etymologyProse(text: string | undefined): string | undefined {
  if (!text) return undefined
  const lines = text
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
  const prose = lines[0] === "Etymology tree" ? lines.at(-1) : lines.join(" ")
  if (!prose || prose.length < 12) return undefined
  return prose.length > 400 ? `${prose.slice(0, 397).replace(/\s+\S*$/, "")}…` : prose
}

/** Thesaurus for one word from every Wiktionary entry with its spelling and part of speech. */
export function thesaurusOf(entries: ThesaurusEntry[], lemma: string, known: Set<string>): Thesaurus {
  const senses = entries.flatMap((e) => e.senses ?? [])
  const out: Thesaurus = {
    synonyms: pickTerms(
      [...entries.flatMap((e) => e.synonyms ?? []), ...senses.flatMap((s) => s.synonyms ?? [])],
      lemma,
      known,
      MAX_SYNONYMS
    ),
    antonyms: pickTerms(
      [...entries.flatMap((e) => e.antonyms ?? []), ...senses.flatMap((s) => s.antonyms ?? [])],
      lemma,
      known,
      MAX_SYNONYMS
    ),
    related: pickTerms(
      [
        ...entries.flatMap((e) => [...(e.related ?? []), ...(e.derived ?? [])]),
        ...senses.flatMap((s) => s.derived ?? []),
      ],
      lemma,
      known,
      MAX_RELATED
    ),
    etymology: entries.map((e) => etymologyProse(e.etymology_text)).find(Boolean),
  }
  return Object.fromEntries(Object.entries(out).filter(([, v]) => (Array.isArray(v) ? v.length : v))) as Thesaurus
}

// Wiktionary labels that make a word unfit for a random "word of the day" when its main meaning carries them. Many
// everyday words (madre, leche, perro) also have a vulgar slang sense further down; those stay in.
const SENSITIVE_TAGS = new Set(["vulgar", "offensive", "slur", "ethnic", "derogatory", "pejorative"])
/**
 * Vulgar, offensive or sexual: kept in the dictionary (it's a reference), left out of the daily words. Judged by the
 * main meaning only (Wiktionary's labels, and our first English meaning): leche is milk first, so it stays.
 */
export function isSensitive(entries: ThesaurusEntry[], glosses: string[]): boolean {
  const main = entries.flatMap((e) => e.senses ?? []).find((s) => s.glosses?.length)
  if ((main?.tags ?? []).some((t) => SENSITIVE_TAGS.has(t))) return true
  return isCrude(mainMeaning(glosses[0] ?? ""))
}

async function main() {
  const { values } = parseArgs({ options: { lang: { type: "string", default: "es" } } })
  const lang = values.lang!
  const key = LANGUAGES[lang]?.capitalisedNouns ? (w: string) => w.toLowerCase() : (w: string) => w
  const dir = join(ROOT, "public/data", lang)
  const dump = join(ROOT, "data-raw", lang, "wiktionary.jsonl.gz")
  if (!existsSync(dump)) throw new Error(`Missing ${dump}: run pnpm data --lang ${lang} first`)

  const index = JSON.parse(readFileSync(join(dir, "index.json"), "utf8")) as IndexEntry[]
  const byLemma = new Map<string, IndexEntry[]>()
  for (const w of index) byLemma.set(key(w.lemma), [...(byLemma.get(key(w.lemma)) ?? []), w])
  const known = new Set(index.map((w) => w.lemma))

  const entries = new Map<string, ThesaurusEntry[]>()
  await streamEntries(
    dump,
    (word) => byLemma.has(key(word)),
    (e) => entries.set(key(e.word), [...(entries.get(key(e.word)) ?? []), e as ThesaurusEntry])
  )

  let enriched = 0
  let missing = 0
  const flagged: string[] = []
  for (const w of index) {
    const file = join(dir, "words", `${w.id}.json`)
    // Windows can't create con.json / nul.json; those words keep their current data there.
    if (!existsSync(file)) {
      missing++
      continue
    }
    const all = entries.get(key(w.lemma)) ?? []
    const samePos = all.filter((e) => mapPos(e.pos) === w.pos)
    const own = samePos.length ? samePos : all
    const t = thesaurusOf(own, w.lemma, known)
    const word = JSON.parse(readFileSync(file, "utf8")) as Word
    const sensitive = isSensitive(own, word.glosses)
    const next = {
      ...word,
      synonyms: undefined,
      antonyms: undefined,
      related: undefined,
      etymology: undefined,
      sensitive: undefined,
      ...t,
      ...(sensitive && { sensitive: true }),
    }
    writeFileSync(file, JSON.stringify(next))
    if (Object.keys(t).length) enriched++
    // The index carries the flag too: the daily words are picked from it.
    delete w.sensitive
    if (sensitive) {
      w.sensitive = true
      flagged.push(w.lemma)
    }
  }
  writeFileSync(join(dir, "index.json"), JSON.stringify(index))
  console.log(`${lang}: ${flagged.length} words kept out of the daily words: ${flagged.join(", ")}`)
  console.log(
    `${lang}: thesaurus data for ${enriched} of ${index.length} words${missing ? ` (${missing} skipped)` : ""}`
  )
}

// Run as a script, not when the test imports it.
if (process.argv[1]?.endsWith("enrich.ts"))
  main().catch((e) => {
    console.error(e)
    process.exit(1)
  })
