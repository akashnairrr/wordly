// Word bank search: one box for both directions. "casa" finds the Spanish word, "house" finds it by its meaning.
import type { IndexEntry } from "./types"
import { stripAccents } from "./words"

export const fold = (s: string) => stripAccents(s.toLowerCase()).trim()

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")

/**
 * How well `w` matches the folded query, lower is better; null for no match.
 * 0 same word, or a meaning is exactly it ("house", "to have"; ties go to the more common word, so "house" finds
 * casa before the loanword house) · 1 word starts with it · 3 a meaning has it as a whole word · 4 word contains it ·
 * 5 a meaning contains it.
 */
export function matchScore(w: Pick<IndexEntry, "lemma" | "gloss">, q: string): number | null {
  if (!q) return null
  const lemma = fold(w.lemma)
  const gloss = fold(w.gloss)
  const meanings = gloss.split(/[,;/()]/).map((m) => m.trim().replace(/^to /, ""))
  if (lemma === q || meanings.includes(q.replace(/^to /, ""))) return 0
  if (lemma.startsWith(q)) return 1
  if (new RegExp(`\\b${escape(q)}\\b`).test(gloss)) return 3
  if (lemma.includes(q)) return 4
  if (gloss.includes(q)) return 5
  return null
}

/** Matching words, best match first, then most common first. */
export function searchIndex<T extends Pick<IndexEntry, "lemma" | "gloss" | "rank">>(index: T[], query: string): T[] {
  const q = fold(query)
  return index
    .map((w) => ({ w, score: matchScore(w, q) }))
    .filter((x): x is { w: T; score: number } => x.score !== null)
    .sort((a, b) => a.score - b.score || a.w.rank - b.w.rank)
    .map((x) => x.w)
}

/** Words in the list that share a meaning with `w` (other than itself): a thesaurus from the list's own glosses. */
export function similarMeaning<T extends Pick<IndexEntry, "id" | "gloss" | "rank" | "pos">>(
  index: T[],
  w: T,
  max = 8
): T[] {
  const meanings = (g: string) =>
    new Set(
      fold(g)
        .split(/[,;/()]/)
        .map((m) => m.trim())
        .filter((m) => m.length > 2)
    )
  const mine = meanings(w.gloss)
  return index
    .filter((o) => o.id !== w.id && o.pos === w.pos && [...meanings(o.gloss)].some((m) => mine.has(m)))
    .sort((a, b) => a.rank - b.rank)
    .slice(0, max)
}
