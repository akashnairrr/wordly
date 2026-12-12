// Online dictionary for words outside the word bank: Wiktionary's definition API (CORS-enabled, no key).
// https://en.wiktionary.org/api/rest_v1/#/Page%20content/get_page_definition__term_

export interface OnlineSense {
  definition: string
  examples: string[]
}

export interface OnlineEntry {
  pos: string
  senses: OnlineSense[]
}

interface RawDefinitions {
  [lang: string]: { partOfSpeech: string; definitions: { definition: string; examples?: string[] }[] }[]
}

/** Definitions come as HTML with links; the reader only needs the text. */
export function htmlText(html: string): string {
  return html
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim()
}

/** `lang`'s entries in a definition API response, empty senses left out. */
export function parseDefinitions(raw: RawDefinitions, lang: string): OnlineEntry[] {
  return (raw[lang] ?? [])
    .map((e) => ({
      pos: e.partOfSpeech,
      senses: e.definitions
        .map((d) => ({ definition: htmlText(d.definition), examples: (d.examples ?? []).map(htmlText).slice(0, 2) }))
        .filter((s) => s.definition),
    }))
    .filter((e) => e.senses.length)
}

/** Wiktionary's entries for `word` in `lang`; [] when it has none. Tries the lowercase spelling too. */
export async function lookupOnline(word: string, lang: string): Promise<OnlineEntry[]> {
  for (const w of [...new Set([word, word.toLowerCase()])]) {
    const res = await fetch(`https://en.wiktionary.org/api/rest_v1/page/definition/${encodeURIComponent(w)}`, {
      headers: { "Api-User-Agent": "Wordly word bank" },
    })
    if (res.status === 404) continue
    if (!res.ok) throw new Error(`Wiktionary ${res.status}`)
    const entries = parseDefinitions((await res.json()) as RawDefinitions, lang)
    if (entries.length) return entries
  }
  return []
}
