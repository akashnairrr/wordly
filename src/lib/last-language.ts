import { LANGUAGE_LIST } from "./languages"

// The language picked last on this device. None until the person picks one: the app then shows a rotating prompt.
const KEY = "wordly:language"
const listeners = new Set<() => void>()

export function saveLastLanguage(code: string) {
  try {
    if (localStorage.getItem(KEY) === code) return
    localStorage.setItem(KEY, code)
  } catch {
    // Storage blocked (private mode): the choice lasts for this page only.
  }
  listeners.forEach((l) => l())
}

/** The saved language, if it's still one the app offers. */
export function readLastLanguage(): string | null {
  try {
    const code = localStorage.getItem(KEY)
    return code && LANGUAGE_LIST.some((l) => l.code === code) ? code : null
  } catch {
    return null
  }
}

/** For useSyncExternalStore: this tab's saves and other tabs' (storage events). */
export function subscribeLastLanguage(listener: () => void) {
  listeners.add(listener)
  const onStorage = (e: StorageEvent) => e.key === KEY && listener()
  window.addEventListener("storage", onStorage)
  return () => {
    listeners.delete(listener)
    window.removeEventListener("storage", onStorage)
  }
}
