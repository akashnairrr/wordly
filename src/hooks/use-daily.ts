"use client"

import { useCallback, useEffect, useSyncExternalStore } from "react"
import {
  DAILY_KEY,
  type DailyMark,
  type DailyPick,
  type DailyState,
  isStale,
  loadDaily,
  markDaily,
  pickDaily,
  saveDaily,
} from "@/lib/daily"
import { fetchIndex } from "@/lib/data"
import { LANGUAGE_LIST } from "@/lib/languages"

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

// One pick at a time, even with two components mounted.
let picking: Promise<void> | null = null

/**
 * Today's five words (picked on first use each day from every language's word list) and the Got it / Skip marks.
 * `state` is null during prerender; `picks` is empty until today's words are chosen.
 */
export function useDaily() {
  const state = useSyncExternalStore(subscribe, get, () => null)
  const stale = !!state && isStale(state)

  useEffect(() => {
    if (!stale || picking) return
    picking = Promise.all(LANGUAGE_LIST.map((l) => fetchIndex(l.code).then((i) => [l.code, i.map((w) => w.id)])))
      .then((pools) => {
        // Checked again: another tab may have picked meanwhile.
        if (isStale(get())) set(pickDaily(get(), Object.fromEntries(pools)))
      })
      .catch(() => {
        // Offline: try again next visit.
      })
      .finally(() => (picking = null))
  }, [stale])

  const mark = useCallback((pick: DailyPick, m: DailyMark | null) => set(markDaily(get(), pick, m)), [])
  const ready = !!state && !stale
  return { state, ready, picks: ready ? state.picks : [], mark }
}
