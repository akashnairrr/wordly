// Per-language settings (voice, speed, example display), stored in localStorage. React hook in hooks/use-settings.ts.
import { RATES } from "./speech"
import type { Settings } from "./types"

// Same key the learning-era app used, so saved voices and speeds carry over; its other fields are ignored.
const key = (lang: string) => `wordly:v1:${lang}`

export const defaultSettings = (): Settings => ({ pageSize: 100, rate: RATES.normal })

export function loadSettings(lang: string): Settings {
  try {
    const saved = JSON.parse(localStorage.getItem(key(lang)) ?? "null") as { settings?: Partial<Settings> } | null
    return { ...defaultSettings(), ...saved?.settings }
  } catch {
    // Unreadable or blocked storage: defaults rather than a crash.
    return defaultSettings()
  }
}

export function saveSettings(lang: string, settings: Settings) {
  try {
    localStorage.setItem(key(lang), JSON.stringify({ version: 1, settings }))
  } catch {
    // Private mode / quota: settings stay in memory for this visit.
  }
}
