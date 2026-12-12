// "5 new words a day" in the language the person picked: a random set per language, picked once per local day, per
// device (localStorage). "Got it" marks a word studied: it never comes back. "Skip" (or leaving it) puts it back in the
// pool for later days. Pure functions here; React hook in hooks/use-daily.ts.

export const DAILY_COUNT = 5
export const DAILY_KEY = "wordly:daily"

export type DailyMark = "got" | "skipped"

/** One language's words for one day. */
export interface DailySet {
  /** Local calendar day (YYYY-MM-DD) the words were picked for. */
  day: string
  ids: string[]
  marks: Record<string, DailyMark>
}

export interface DailyState {
  version: 2
  /** Today's (or the last) set per language. */
  sets: Record<string, DailySet>
  /** Every word ever marked "Got it" ("lang:id" → ISO time). Never picked again. */
  studied: Record<string, string>
}

export const studiedKey = (lang: string, id: string) => `${lang}:${id}`

// Local calendar day, so the set changes at the user's midnight, not UTC's.
export const localDay = (d: Date) => d.toLocaleDateString("en-CA")

export const emptyDaily = (): DailyState => ({ version: 2, sets: {}, studied: {} })

/** True when `lang` has no words for today yet. */
export const isStale = (s: DailyState, lang: string, now = new Date()) => s.sets[lang]?.day !== localDay(now)

/** Today's words for `lang`: `count` random words from `ids` not studied yet. */
export function pickDaily(
  s: DailyState,
  lang: string,
  ids: string[],
  now = new Date(),
  random = Math.random,
  count = DAILY_COUNT
): DailyState {
  const left = ids.filter((id) => !s.studied[studiedKey(lang, id)])
  const picks: string[] = []
  while (picks.length < count && left.length) picks.push(left.splice(Math.floor(random() * left.length), 1)[0]!)
  return { ...s, sets: { ...s.sets, [lang]: { day: localDay(now), ids: picks, marks: {} } } }
}

/** Got it / Skip for one of today's words; null clears the mark (and un-studies a "Got it"). */
export function markDaily(
  s: DailyState,
  lang: string,
  id: string,
  mark: DailyMark | null,
  now = new Date()
): DailyState {
  const set = s.sets[lang]
  if (!set) return s
  const marks = { ...set.marks }
  const studied = { ...s.studied }
  delete marks[id]
  delete studied[studiedKey(lang, id)]
  if (mark) marks[id] = mark
  if (mark === "got") studied[studiedKey(lang, id)] = now.toISOString()
  return { ...s, sets: { ...s.sets, [lang]: { ...set, marks } }, studied }
}

/** Reads a saved state; the first version (one mixed-language set) keeps its studied words. */
export function parseDaily(x: unknown): DailyState {
  const s = x as Partial<DailyState> & { version?: number }
  if (!s || typeof s.studied !== "object" || s.studied === null) return emptyDaily()
  return { version: 2, sets: s.version === 2 && s.sets ? s.sets : {}, studied: s.studied }
}

export function loadDaily(): DailyState {
  try {
    return parseDaily(JSON.parse(localStorage.getItem(DAILY_KEY) ?? "null"))
  } catch {
    // Unreadable or blocked storage: start fresh rather than crash.
    return emptyDaily()
  }
}

export function saveDaily(s: DailyState) {
  try {
    localStorage.setItem(DAILY_KEY, JSON.stringify(s))
  } catch {
    // Private mode / quota: today's words stay in memory for this visit.
  }
}
