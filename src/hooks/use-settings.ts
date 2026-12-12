"use client"

import { useCallback, useSyncExternalStore } from "react"
import { loadSettings, saveSettings } from "@/lib/settings"
import type { Settings } from "@/lib/types"

// One in-memory snapshot per language, shared by every component; localStorage is the source of truth.
const snapshots = new Map<string, Settings>()
const listeners = new Set<() => void>()

function get(lang: string): Settings {
  let s = snapshots.get(lang)
  if (!s) snapshots.set(lang, (s = loadSettings(lang)))
  return s
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  // Another tab changed settings: drop cached snapshots so the next read picks it up.
  const onStorage = (e: StorageEvent) => {
    if (e.key?.startsWith("wordly:v1:")) {
      snapshots.clear()
      listener()
    }
  }
  window.addEventListener("storage", onStorage)
  return () => {
    listeners.delete(listener)
    window.removeEventListener("storage", onStorage)
  }
}

/** Settings for `lang`; null during prerender/first paint (localStorage isn't readable on the server). */
export function useSettings(lang: string): readonly [Settings | null, (patch: Partial<Settings>) => void] {
  const settings = useSyncExternalStore(
    subscribe,
    () => get(lang),
    () => null
  )
  const update = useCallback(
    (patch: Partial<Settings>) => {
      const next = { ...get(lang), ...patch }
      snapshots.set(lang, next)
      saveSettings(lang, next)
      listeners.forEach((l) => l())
    },
    [lang]
  )
  return [settings, update] as const
}
