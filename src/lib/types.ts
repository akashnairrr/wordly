// Shared by the data pipeline (scripts/build-data) and the app.

export type Pos = "noun" | "verb" | "adj" | "adv" | "pron" | "prep" | "conj" | "det" | "intj" | "num" | "other"

export type Mood = "indicative" | "subjunctive" | "imperative"
export type Tense =
  "present" | "preterite" | "imperfect" | "perfect" | "future" | "conditional" | "affirmative" | "negative"
export type Person = "1s" | "2s" | "3s" | "1p" | "2p" | "3p"

export type Conjugation = Partial<Record<Mood, Partial<Record<Tense, Partial<Record<Person, string>>>>>>

/** Meaning of one word in an example sentence. */
export interface TokenGloss {
  /** Short English meaning. */
  g: string
  /** Dictionary form, when the word is inflected (vamos → ir). */
  l?: string
}

export interface Example {
  text: string
  en: string
  /** Human recording of `text` (Tatoeba), when one exists. */
  audio?: string
  /**
   * Word-by-word meanings, aligned with the letter runs of `text` (tokenize()). null for the word being taught,
   * words inside a phrase, and words with no known meaning.
   */
  words?: (TokenGloss | null)[]
  /** Multi-word phrases as [first token, end token (exclusive), meaning]. */
  phrases?: [number, number, string][]
}

export interface WordForms {
  masculine?: string
  feminine?: string
  neuter?: string
  plural?: string
  masculinePlural?: string
  femininePlural?: string
  genitive?: string
  comparative?: string
  superlative?: string
}

export interface Word {
  id: string
  lemma: string
  pos: Pos
  /** Spoken-frequency rank among lemmas (1 = most common). */
  rank: number
  /** Teaching position: curriculum words first (unit by unit), then the rest by frequency. 1-based, contiguous. */
  order: number
  /** Course unit (src/lib/units.ts), for words in the curriculum. */
  unit?: number
  /** Never empty: entries without a meaning are dropped by the data pipeline. */
  glosses: [string, ...string[]]
  ipa?: string
  /** Human recording of the lemma (Lingua Libre / Wiktionary), when one exists. */
  audio?: string
  /** Human recordings of inflected forms (form → URL), for those that have one. */
  formAudio?: Record<string, string>
  gender?: "m" | "f" | "n" | "mf"
  forms?: WordForms
  conjugation?: Conjugation
  nonFinite?: { gerund?: string; participle?: string }
  /** Past tense by gender and number rather than person (Russian делал, делала, делало, делали). */
  past?: Partial<Record<"m" | "f" | "n" | "p", string>>
  /** Russian verbs come in pairs: делать (imperfective) ↔ сделать (perfective). */
  aspect?: "imperfective" | "perfective"
  aspectPartner?: string
  examples: Example[]
  /** Thesaurus (Wiktionary, via scripts/build-data/enrich.ts): words in our list come first. */
  synonyms?: string[]
  antonyms?: string[]
  /** Related and derived words (casa → casita, ama de casa). */
  related?: string[]
  /** Word origin, one short paragraph. */
  etymology?: string
  /** Vulgar, offensive or sexual (scripts/build-data/enrich.ts): never one of the daily words. */
  sensitive?: true
}

/** One row of public/data/<lang>/index.json. */
export interface IndexEntry {
  id: string
  lemma: string
  pos: Pos
  rank: number
  order: number
  unit?: number
  gloss: string
  /** See Word.sensitive. */
  sensitive?: true
}

export interface Settings {
  /** Words per page on the word list. */
  pageSize: number
  voiceURI?: string
  rate: number
}
