"use client"

import { useColorScheme } from "@mui/material/styles"
import { useEffect } from "react"

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? ""

/**
 * Keeps the browser tab's icon in step with the light / dark mode picked in the app (not the system's). Next.js
 * re-adds its own icon link as pages load, so this watches <head> and corrects any it adds.
 */
export function TabIcon() {
  const { colorScheme } = useColorScheme()
  useEffect(() => {
    if (!colorScheme) return
    const href = `${BASE}/icon-${colorScheme}.svg`
    const apply = () =>
      document.querySelectorAll<HTMLLinkElement>('link[rel~="icon"]').forEach((l) => {
        if (l.getAttribute("href") !== href) l.setAttribute("href", href)
      })
    apply()
    const watcher = new MutationObserver(apply)
    watcher.observe(document.head, { childList: true, subtree: true, attributes: true, attributeFilter: ["href"] })
    return () => watcher.disconnect()
  }, [colorScheme])
  return null
}
