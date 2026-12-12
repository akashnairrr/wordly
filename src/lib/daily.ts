// "5 new words a day": a random set across every language, picked once per local day, per device (localStorage).
// "Got it" marks a word studied: it never comes back. "Skip" (or leaving it) puts it back in the pool for later days.
// Pure functions here; React hook in hooks/use-daily.ts.

export const DAILY_COUNT = 5
export const DAILY_KEY = "wordly:daily"

export interface DailyPick {
  lang: string
  id: string
}

export type DailyMark = "got" | "skipped"

export interface DailyState {
  version: 1
  /** Local calendar day (YYYY-MM-DD) today's picks were made for. */
  day: string | null
  picks: DailyPick[]
  /** What was done with today's picks, by pickKey. */
  marks: Record<string, DailyMark>
  /** Every word ever marked "Got it" (pickKey → ISO time). Never picked again. */
  studied: Record<string, string>
}

export const pickKey = (p: DailyPick) => `${p.lang}:${p.id}`

// Local calendar day, so the set changes at the user's midnight, not UTC's.
export const localDay = (d: Date) => d.toLocaleDateString("en-CA")

export const emptyDaily = (): DailyState => ({ version: 1, day: null, picks: [], marks: {}, studied: {} })

export const isStale = (s: DailyState, now = new Date()) => s.day !== localDay(now)

/**
 * Today's words: `count` random words not studied yet, from a random language each time (languages that run out drop
 * out). `pools` maps language → word ids.
 */
export function pickDaily(
  s: DailyState,
  pools: Record<string, string[]>,
  now = new Date(),
  random = Math.random,
  count = DAILY_COUNT
): DailyState {
  const left = Object.fromEntries(
    Object.entries(pools).map(([lang, ids]) => [lang, ids.filter((id) => !s.studied[pickKey({ lang, id })])])
  )
  const picks: DailyPick[] = []
  while (picks.length < count) {
    const langs = Object.keys(left).filter((l) => left[l]!.length)
    if (!langs.length) break
    const lang = langs[Math.floor(random() * langs.length)]!
    const ids = left[lang]!
    const [id] = ids.splice(Math.floor(random() * ids.length), 1)
    picks.push({ lang, id: id! })
  }
  return { ...s, day: localDay(now), picks, marks: {} }
}

/** Got it / Skip for one of today's words; null clears the mark (and un-studies a "Got it"). */
export function markDaily(s: DailyState, pick: DailyPick, mark: DailyMark | null, now = new Date()): DailyState {
  const key = pickKey(pick)
  const marks = { ...s.marks }
  const studied = { ...s.studied }
  delete marks[key]
  delete studied[key]
  if (mark) marks[key] = mark
  if (mark === "got") studied[key] = now.toISOString()
  return { ...s, marks, studied }
}

function isDaily(x: unknown): x is DailyState {
  const s = x as DailyState
  return !!s && s.version === 1 && Array.isArray(s.picks) && typeof s.studied === "object"
}

export function loadDaily(): DailyState {
  try {
    const s = JSON.parse(localStorage.getItem(DAILY_KEY) ?? "null")
    if (isDaily(s)) return { ...emptyDaily(), ...s }
  } catch {
    // Unreadable or blocked storage: start fresh rather than crash.
  }
  return emptyDaily()
}

export function saveDaily(s: DailyState) {
  try {
    localStorage.setItem(DAILY_KEY, JSON.stringify(s))
  } catch {
    // Private mode / quota: today's words stay in memory for this visit.
  }
}
