"use client"

import Box from "@mui/material/Box"
import Button from "@mui/material/Button"
import InputBase from "@mui/material/InputBase"
import Skeleton from "@mui/material/Skeleton"
import NextLink from "next/link"
import { useRouter } from "next/navigation"
import { useEffect, useState, useSyncExternalStore } from "react"
import { Flag } from "@/components/flag"
import { LanguageSelect } from "@/components/language-select"
import { ButtonLink, noSubscribe } from "@/components/links"
import { pickKey } from "@/lib/daily"
import { fetchIndex } from "@/lib/data"
import { getLanguage, LANGUAGE_LIST } from "@/lib/languages"
import { readLastLanguage, saveLastLanguage } from "@/lib/last-language"
import type { IndexEntry } from "@/lib/types"
import { wordHref } from "@/lib/words"
import { useDaily } from "@/hooks/use-daily"
import { C, cardSx, displayFontSx, labelSx } from "@/theme"

/** The home page's search: pick a language, type a word in it or in English, land in that dictionary. */
export function HomeSearch() {
  const router = useRouter()
  // Read after hydration only; the static HTML starts on the first language.
  const saved = useSyncExternalStore(noSubscribe, readLastLanguage, () => null)
  const [picked, setPicked] = useState<string | null>(null)
  const [q, setQ] = useState("")
  const lang = picked ?? saved ?? LANGUAGE_LIST[0]!.code

  const go = () => {
    saveLastLanguage(lang)
    router.push(`/${lang}/${q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ""}`)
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
        value={lang}
        onChange={setPicked}
        sx={{ flexShrink: 0, "& .MuiOutlinedInput-notchedOutline": { border: 0 }, bgcolor: C.bg, borderRadius: 999 }}
      />
      <InputBase
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder={`A word in ${getLanguage(lang).name} or English`}
        inputProps={{ "aria-label": "Word to look up", lang }}
        sx={{ flex: "1 1 200px", px: 1.5, fontSize: 18, minHeight: 44 }}
      />
      <Button type="submit" sx={{ flex: { xs: "1 1 100%", sm: "0 0 auto" } }}>
        Look up
      </Button>
    </Box>
  )
}

/** The home page's peek at today's five words. */
export function DailyPreview() {
  const { picks, state } = useDaily()
  const [entries, setEntries] = useState<Record<string, IndexEntry>>({})
  const keys = picks.map(pickKey).join(",")

  useEffect(() => {
    let live = true
    const langs = [...new Set(picks.map((p) => p.lang))]
    Promise.all(langs.map((l) => fetchIndex(l).then((i) => i.map((w) => [`${l}:${w.id}`, w] as const)))).then(
      (all) => live && setEntries(Object.fromEntries(all.flat())),
      () => {}
    )
    return () => {
      live = false
    }
    // picks is rebuilt on every render; its keys say when it really changed.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [keys])

  const done = picks.filter((p) => state?.marks[pickKey(p)]).length
  return (
    <Box sx={{ ...cardSx, p: { xs: 2.5, sm: 3.5 }, bgcolor: C.tintSoft, borderColor: "transparent" }}>
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 2, flexWrap: "wrap" }}>
        <div>
          <Box sx={labelSx}>Today</Box>
          <Box component="h2" sx={{ ...displayFontSx, fontSize: 28, m: "4px 0 0", color: C.ink }}>
            5 new words
          </Box>
        </div>
        <ButtonLink href="/daily/">
          {done === 0 ? "Start" : done < picks.length ? "Continue" : "See them again"}
        </ButtonLink>
      </Box>
      <Box component="ul" sx={{ listStyle: "none", m: "16px 0 0", p: 0, display: "grid", gap: 1 }}>
        {picks.length === 0
          ? [0, 1, 2].map((n) => <Skeleton key={n} sx={{ height: 52, bgcolor: C.surface }} />)
          : picks.map((p) => {
              const w = entries[pickKey(p)]
              const m = state?.marks[pickKey(p)]
              return (
                <li key={pickKey(p)}>
                  <Box
                    component={NextLink}
                    href={wordHref(p.lang, p.id)}
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 1.5,
                      px: 2,
                      py: 1.25,
                      borderRadius: "14px",
                      bgcolor: C.surface,
                      color: C.ink,
                      textDecoration: "none",
                      "&:hover b": { color: C.accent },
                    }}
                  >
                    <Flag country={getLanguage(p.lang).country} height={16} />
                    <Box component="b" lang={p.lang} sx={{ ...displayFontSx, fontSize: 19 }}>
                      {w?.lemma ?? "…"}
                    </Box>
                    <Box
                      component="span"
                      sx={{
                        flex: 1,
                        minWidth: 0,
                        color: C.muted,
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {/* Meanings hide until the word is studied or skipped: a small surprise on the Today page. */}
                      {m ? w?.gloss : ""}
                    </Box>
                    {m === "got" && (
                      <Box component="span" aria-label="studied" sx={{ color: C.green }}>
                        ✓
                      </Box>
                    )}
                  </Box>
                </li>
              )
            })}
      </Box>
    </Box>
  )
}

/** Every dictionary, flag and native name first. */
export function LanguageList() {
  return (
    <Box component="ul" sx={{ listStyle: "none", m: 0, p: 0, display: "grid", gap: 1 }}>
      {LANGUAGE_LIST.map((l) => (
        <li key={l.code}>
          <Box
            component={NextLink}
            href={`/${l.code}/`}
            sx={{
              ...cardSx,
              display: "flex",
              alignItems: "center",
              gap: 1.75,
              px: 2.25,
              py: 1.5,
              color: C.ink,
              textDecoration: "none",
              "&:hover": { borderColor: C.lineStrong },
            }}
          >
            <Flag country={l.country} height={20} />
            <Box sx={{ flex: 1 }}>
              <Box component="span" lang={l.code} sx={{ ...displayFontSx, fontSize: 20 }}>
                {l.nativeName}
              </Box>
              <Box component="span" sx={{ color: C.muted, ml: 1, fontSize: 14 }}>
                {l.name}
              </Box>
            </Box>
            <Box component="span" sx={{ fontSize: 13, color: C.muted }}>
              5,000 words →
            </Box>
          </Box>
        </li>
      ))}
    </Box>
  )
}
