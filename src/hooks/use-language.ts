"use client"

import { useSyncExternalStore } from "react"
import { readLastLanguage, saveLastLanguage, subscribeLastLanguage } from "@/lib/last-language"

/** The language picked last on this device (null until one is picked, and while prerendering), and a setter. */
export function useChosenLanguage(): readonly [string | null, (code: string) => void] {
  const lang = useSyncExternalStore(subscribeLastLanguage, readLastLanguage, () => null)
  return [lang, saveLastLanguage] as const
}
