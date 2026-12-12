"use client"

import { useCallback, useEffect, useSyncExternalStore } from "react"
import {
  DAILY_KEY,
  type DailyMark,
  type DailyState,
  isStale,
  loadDaily,
  markDaily,
  pickDaily,
  saveDaily,
} from "@/lib/daily"
import { fetchIndex } from "@/lib/data"

// One snapshot shared by every component; localStorage is the source of truth.
let snapshot: DailyState | null = null
const listeners = new Set<() => void>()

const get = () => (snapshot ??= loadDaily())

function set(next: DailyState) {
  snapshot = next
  saveDaily(next)
  listeners.forEach((l) => l())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  // Another tab marked a word: re-read.
  const onStorage = (e: StorageEvent) => {
    if (e.key === DAILY_KEY) {
      snapshot = null
      listener()
    }
  }
  window.addEventListener("storage", onStorage)
  return () => {
    listeners.delete(listener)
    window.removeEventListener("storage", onStorage)
  }
}

// One pick per language at a time, even with two components mounted.
const picking = new Set<string>()

/**
 * Today's five words in `lang` (picked from its word list on first use each day) and the Got it / Skip marks.
 * `ready` is false while prerendering and until today's words are chosen.
 */
export function useDaily(lang: string | null) {
  const state = useSyncExternalStore(subscribe, get, () => null)
  const stale = !!state && !!lang && isStale(state, lang)

  useEffect(() => {
    if (!lang || picking.has(lang)) return
    picking.add(lang)
    fetchIndex(lang)
      .then((index) => {
        // Vulgar or offensive words stay in the dictionary but are never daily words.
        const unsafe = new Set(index.filter((w) => w.sensitive).map((w) => w.id))
        const today = get().sets[lang]
        // Checked again: another tab may have picked meanwhile. A set picked before a word was flagged is redone.
        if (isStale(get(), lang) || today?.ids.some((id) => unsafe.has(id)))
          set(
            pickDaily(
              get(),
              lang,
              index.filter((w) => !unsafe.has(w.id)).map((w) => w.id)
            )
          )
      })
      .catch(() => {
        // Offline: try again next visit.
      })
      .finally(() => picking.delete(lang))
  }, [stale, lang])

  const mark = useCallback((id: string, m: DailyMark | null) => lang && set(markDaily(get(), lang, id, m)), [lang])
  const today = state && lang && !stale ? state.sets[lang] : undefined
  return { state, ready: !!today, ids: today?.ids ?? [], marks: today?.marks ?? {}, mark }
}
