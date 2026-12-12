"use client"

import Box from "@mui/material/Box"
import Button from "@mui/material/Button"
import InputBase from "@mui/material/InputBase"
import { useRouter } from "next/navigation"
import { useRef, useState } from "react"
import { LanguageSelect } from "@/components/language-select"
import { getLanguage } from "@/lib/languages"
import { useChosenLanguage } from "@/hooks/use-language"
import { C, cardSx } from "@/theme"

/**
 * The home page's search: pick a language (rotating prompt until one is picked; remembered after), type a word in it
 * or in English, land in that dictionary.
 */
export function HomeSearch() {
  const router = useRouter()
  const [lang, choose] = useChosenLanguage()
  const [q, setQ] = useState("")
  const [menuOpen, setMenuOpen] = useState(false)
  const input = useRef<HTMLInputElement>(null)

  const go = (code = lang) => {
    // No language yet: open the picker; picking one finishes the search.
    if (!code) return setMenuOpen(true)
    router.push(`/${code}/${q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ""}`)
  }

  return (
    <Box
      component="form"
      role="search"
      onSubmit={(e) => {
        e.preventDefault()
        go()
      }}
      sx={{
        ...cardSx,
        display: "flex",
        flexWrap: { xs: "wrap", sm: "nowrap" },
        alignItems: "center",
        gap: 1,
        p: 1,
        borderRadius: { xs: "20px", sm: "999px" },
      }}
    >
      <LanguageSelect
        size="small"
        value={lang ?? ""}
        onChange={(code) => {
          choose(code)
          if (q.trim()) go(code)
          // Picked: now they can type.
          else setTimeout(() => input.current?.focus(), 0)
        }}
        rotate
        open={menuOpen}
        onOpenChange={setMenuOpen}
        sx={{ flexShrink: 0, "& .MuiOutlinedInput-notchedOutline": { border: 0 }, bgcolor: C.bg, borderRadius: 999 }}
      />
      <InputBase
        value={q}
        onChange={(e) => setQ(e.target.value)}
        // First visit: the box opens the language picker; typing starts once a language is picked.
        readOnly={!lang}
        onMouseDown={(e) => {
          if (lang) return
          e.preventDefault()
          setMenuOpen(true)
        }}
        onKeyDown={(e) => {
          if (!lang && e.key !== "Tab") {
            e.preventDefault()
            setMenuOpen(true)
          }
        }}
        inputRef={input}
        placeholder={lang ? `A word in ${getLanguage(lang).name} or English` : "Pick a language to start"}
        inputProps={{ "aria-label": "Word to look up", lang: lang ?? undefined }}
        sx={{ flex: "1 1 200px", px: 1.5, fontSize: { xs: 17, sm: 19 }, minHeight: { xs: 44, sm: 52 } }}
      />
      <Button type="submit" sx={{ flex: { xs: "1 1 100%", sm: "0 0 auto" } }}>
        Look up
      </Button>
    </Box>
  )
}
