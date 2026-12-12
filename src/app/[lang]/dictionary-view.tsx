"use client"

import Box from "@mui/material/Box"
import ButtonBase from "@mui/material/ButtonBase"
import IconButton from "@mui/material/IconButton"
import InputAdornment from "@mui/material/InputAdornment"
import Link from "@mui/material/Link"
import Pagination from "@mui/material/Pagination"
import Paper from "@mui/material/Paper"
import Skeleton from "@mui/material/Skeleton"
import SvgIcon from "@mui/material/SvgIcon"
import TextField from "@mui/material/TextField"
import Typography from "@mui/material/Typography"
import NextLink from "next/link"
import { useSearchParams } from "next/navigation"
import { useEffect, useState } from "react"
import { EmptyState } from "@/components/empty-state"
import { wordsSearchKey } from "@/components/links"
import { useSpeech } from "@/components/speech-provider"
import { getLanguage, POS_LABELS } from "@/lib/languages"
import { fold, searchIndex } from "@/lib/search"
import type { Pos } from "@/lib/types"
import { useIndex } from "@/hooks/use-index"
import { useSettings } from "@/hooks/use-settings"
import { wordHref } from "@/lib/words"
import { C, displayFontSx, labelSx, numSx } from "@/theme"
import { OnlineResults } from "./lookup/lookup-view"

const PAGE_SIZES = [25, 50, 100]
const POS_FILTERS: Pos[] = ["noun", "verb", "adj", "adv", "pron", "prep", "conj", "intj"]

type Sort = "common" | "az"
const SORTS: { id: Sort; label: string }[] = [
  { id: "common", label: "Most common first" },
  { id: "az", label: "A to Z" },
]

/** Mirrors the search into the URL (?q=&pos=&sort=&page=) so going back restores it. */
function syncUrl(next: { q?: string; pos?: Pos | "all"; sort?: Sort; page?: string }) {
  const params = new URLSearchParams(window.location.search)
  for (const [key, value] of Object.entries(next)) {
    if (value && value !== "all" && value !== "common") params.set(key, value)
    else params.delete(key)
  }
  const qs = params.toString()
  window.history.replaceState(null, "", qs ? `?${qs}` : window.location.pathname)
}

// Online lookups wait for a pause in typing.
const ONLINE_DELAY = 700

interface DictionaryViewProps {
  lang: string
}

/** The word bank: search both ways (Spanish or English), browse by part of speech, fall back to online lookups. */
export function DictionaryView({ lang }: DictionaryViewProps) {
  const language = getLanguage(lang)
  const [settings, update] = useSettings(lang)
  const { index, error } = useIndex(lang)
  const { available, say } = useSpeech()
  const params = useSearchParams()
  const [pos, setPos] = useState<Pos | "all">(POS_FILTERS.find((p) => p === params.get("pos")) ?? "all")
  const [sort, setSort] = useState<Sort>(SORTS.find((s) => s.id === params.get("sort"))?.id ?? "common")
  const [query, setQuery] = useState(params.get("q") ?? "")
  const [onlineQuery, setOnlineQuery] = useState(query)
  const [page, setPage] = useState(Math.max(1, Number(params.get("page")) || 1))

  // The word page's "← Dictionary" link returns to this exact search.
  useEffect(() => {
    try {
      sessionStorage.setItem(wordsSearchKey(lang), window.location.search)
    } catch {
      // Storage blocked: the back link shows the plain list.
    }
  }, [lang, query, pos, sort, page])

  useEffect(() => {
    const t = setTimeout(() => setOnlineQuery(query), ONLINE_DELAY)
    return () => clearTimeout(t)
  }, [query])

  if (error) return <EmptyState text={`Could not load words: ${error}`} />

  const q = query.trim()
  const matches = index ? (q ? searchIndex(index, q) : [...index]) : []
  const list = matches.filter((w) => pos === "all" || w.pos === pos)
  if (!q) list.sort(sort === "az" ? (a, b) => a.lemma.localeCompare(b.lemma, lang) : (a, b) => a.rank - b.rank)
  const exact = list.some((w) => fold(w.lemma) === fold(q))

  const size = PAGE_SIZES.includes(settings?.pageSize ?? 0) ? settings!.pageSize : 50
  const pages = Math.max(1, Math.ceil(list.length / size))
  const current = Math.min(page, pages)

  const changeQuery = (value: string) => {
    setQuery(value)
    syncUrl({ q: value, page: "" })
    setPage(1)
  }

  return (
    <>
      <Box component="header" sx={{ mt: { xs: 3, sm: 5 }, mb: 3 }}>
        <Typography variant="h1">{language.name} dictionary</Typography>
        <Box component="p" sx={{ m: "8px 0 0", color: C.muted, maxWidth: "56ch" }}>
          The 5,000 most-spoken {language.name} words with meanings, synonyms, forms and real sentences. Search in{" "}
          {language.name} or English; anything else is looked up online.
        </Box>
      </Box>

      <TextField
        fullWidth
        type="search"
        placeholder={`Search in ${language.name} or English`}
        value={query}
        onChange={(e) => changeQuery(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && setOnlineQuery(query)}
        slotProps={{
          htmlInput: { "aria-label": "Search words", lang },
          input: {
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon />
              </InputAdornment>
            ),
          },
        }}
        sx={{
          "& .MuiOutlinedInput-root": { minHeight: 56, fontSize: 18, borderRadius: 999, boxShadow: C.shadow, pl: 2 },
        }}
      />

      <Box
        role="group"
        aria-label="Part of speech"
        sx={{ display: "flex", gap: 1, mt: 2, overflowX: "auto", scrollbarWidth: "none", pb: 0.5 }}
      >
        {(["all", ...POS_FILTERS] as const).map((p) => {
          const active = pos === p
          return (
            <ButtonBase
              key={p}
              aria-pressed={active}
              onClick={() => {
                setPos(p)
                syncUrl({ pos: p, page: "" })
                setPage(1)
              }}
              sx={{
                flexShrink: 0,
                px: 1.75,
                py: 0.75,
                borderRadius: 999,
                fontSize: 14,
                fontWeight: 500,
                border: `1px solid ${active ? C.ink : C.line}`,
                bgcolor: active ? C.ink : C.surface,
                color: active ? C.bg : C.ink,
              }}
            >
              {p === "all" ? "All" : POS_LABELS[p]}
            </ButtonBase>
          )
        })}
      </Box>

      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 2, mt: 2.5, mb: 1 }}>
        <Box sx={{ ...labelSx }}>
          {!index ? " " : q ? `${list.length} ${list.length === 1 ? "match" : "matches"}` : `${list.length} words`}
        </Box>
        {!q && (
          <TextField
            select
            size="small"
            value={sort}
            onChange={(e) => {
              setSort(e.target.value as Sort)
              syncUrl({ sort: e.target.value as Sort, page: "" })
              setPage(1)
            }}
            slotProps={{ select: { native: true }, htmlInput: { "aria-label": "Sort" } }}
            sx={{ "& .MuiOutlinedInput-root": { minHeight: 36, borderRadius: 999, fontSize: 14 } }}
          >
            {SORTS.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </TextField>
        )}
      </Box>

      {!index ? (
        <Skeleton sx={{ minHeight: 480 }} />
      ) : list.length === 0 ? (
        <Box sx={{ mt: 1 }}>
          <Box component="p" sx={{ mt: 0, color: C.muted }}>
            {q ? (
              <>
                “{q}” isn&apos;t in the word bank{pos !== "all" ? ` as a ${POS_LABELS[pos].toLowerCase()}` : ""}. From
                online dictionaries:
              </>
            ) : (
              "No words match."
            )}
          </Box>
          {q && <OnlineResults lang={lang} query={onlineQuery} />}
        </Box>
      ) : (
        <Paper
          variant="outlined"
          component="ol"
          id="word-list"
          sx={{ listStyle: "none", m: 0, p: 0, overflow: "hidden", scrollMarginTop: 80 }}
        >
          {list.slice((current - 1) * size, current * size).map((w) => (
            <Box
              component="li"
              key={w.id}
              sx={{
                display: "flex",
                alignItems: "center",
                borderBottom: `1px solid ${C.line}`,
                "&:last-child": { borderBottom: 0 },
              }}
            >
              <Box
                component={NextLink}
                href={wordHref(lang, w.id)}
                sx={{
                  flex: 1,
                  minWidth: 0,
                  display: "flex",
                  alignItems: "baseline",
                  gap: 1.5,
                  px: { xs: 2, sm: 2.5 },
                  py: 1.75,
                  color: C.ink,
                  textDecoration: "none",
                  "&:hover": { bgcolor: C.bg },
                  "&:hover b": { color: C.accent },
                }}
              >
                <Box component="b" lang={lang} sx={{ ...displayFontSx, fontSize: 20, flexShrink: 0 }}>
                  {w.lemma}
                </Box>
                <Box
                  component="span"
                  sx={{ flex: 1, color: C.muted, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}
                >
                  {w.gloss}
                </Box>
                <Box
                  component="span"
                  sx={{ fontSize: 13, color: C.muted, flexShrink: 0, display: { xs: "none", sm: "inline" } }}
                >
                  {POS_LABELS[w.pos]}
                </Box>
                <Box
                  component="span"
                  title="Rank among the most spoken words"
                  sx={{ ...numSx, fontSize: 12, color: C.muted, width: "5ch", textAlign: "right", flexShrink: 0 }}
                >
                  #{w.rank}
                </Box>
              </Box>
              {available && (
                <IconButton
                  size="small"
                  onClick={() => say(w.lemma)}
                  aria-label={`Hear “${w.lemma}”`}
                  sx={{ mr: 1, color: C.muted, "&:hover": { color: C.ink } }}
                >
                  <SvgIcon sx={{ fontSize: 18 }}>
                    <path d="M8 5v14l11-7z" />
                  </SvgIcon>
                </IconButton>
              )}
            </Box>
          ))}
        </Paper>
      )}

      {q && list.length > 0 && !exact && !q.includes(" ") && (
        <Box component="p" sx={{ mt: 2, color: C.muted }}>
          Not what you meant?{" "}
          <Link component={NextLink} href={`/${lang}/lookup/?q=${encodeURIComponent(q)}`}>
            Look up “{q}” online
          </Link>
        </Box>
      )}

      <Box sx={{ display: "flex", flexWrap: "wrap", justifyContent: "center", alignItems: "center", gap: 2, mt: 3 }}>
        {pages > 1 && (
          <Pagination
            page={current}
            count={pages}
            onChange={(_, p) => {
              setPage(p)
              syncUrl({ page: p > 1 ? String(p) : "" })
              document.getElementById("word-list")?.scrollIntoView()
            }}
          />
        )}
        {list.length > PAGE_SIZES[0]! && (
          <TextField
            select
            size="small"
            value={size}
            onChange={(e) => {
              const next = Number(e.target.value)
              // Stay on the page that holds the first word currently shown.
              const p = Math.floor(((current - 1) * size) / next) + 1
              update({ pageSize: next })
              setPage(p)
              syncUrl({ page: p > 1 ? String(p) : "" })
            }}
            slotProps={{ select: { native: true }, htmlInput: { "aria-label": "Words per page" } }}
            sx={{ "& .MuiOutlinedInput-root": { minHeight: 36, borderRadius: 999, fontSize: 14 } }}
          >
            {PAGE_SIZES.map((n) => (
              <option key={n} value={n}>
                {n} per page
              </option>
            ))}
          </TextField>
        )}
      </Box>
    </>
  )
}

function SearchIcon() {
  return (
    <SvgIcon sx={{ fill: "none", stroke: C.muted, strokeWidth: 2, strokeLinecap: "round", fontSize: 22 }}>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </SvgIcon>
  )
}
