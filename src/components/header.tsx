"use client"

import AppBar from "@mui/material/AppBar"
import Box from "@mui/material/Box"
import Drawer from "@mui/material/Drawer"
import IconButton from "@mui/material/IconButton"
import SvgIcon from "@mui/material/SvgIcon"
import Toolbar from "@mui/material/Toolbar"
import NextLink from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { LANGUAGE_LIST } from "@/lib/languages"
import { useChosenLanguage } from "@/hooks/use-language"
import { C, displayFontSx, wideColumnSx, Z } from "@/theme"
import { DarkModeToggle } from "./dark-mode-toggle"
import { LanguageSelect } from "./language-select"
import { VersionChip } from "./version-chip"

interface HeaderProps {
  /** The page's language; pages without one (home, Today) use the language picked last. */
  lang?: string
}

export function Header({ lang: pageLang }: HeaderProps) {
  const router = useRouter()
  const path = usePathname()
  const [chosen, choose] = useChosenLanguage()
  const [menuOpen, setMenuOpen] = useState(false)
  // Nothing picked yet: the picker rotates through the languages, and links go to the first one.
  const lang = pageLang ?? chosen ?? LANGUAGE_LIST[0]!.code

  // Every language page remembers its language for the pages that don't have one, and for the next visit.
  useEffect(() => {
    if (pageLang) choose(pageLang)
  }, [pageLang, choose])

  // Switching language keeps you on the same kind of page (translate, basics…); a word goes back to the dictionary.
  const switchTo = (to: string) => {
    choose(to)
    if (!pageLang || to === pageLang) return
    const page = path.slice(`/${pageLang}/`.length)
    router.push(/^(word|lookup)/.test(page) ? `/${to}/` : `/${to}/${page}`)
  }

  return (
    <AppBar
      position="sticky"
      elevation={0}
      color="inherit"
      sx={{
        zIndex: Z.header,
        bgcolor: "color-mix(in srgb, var(--c-bg) 88%, transparent)",
        backdropFilter: "saturate(1.4) blur(12px)",
        borderBottom: `1px solid ${C.line}`,
        pt: "env(safe-area-inset-top)",
      }}
    >
      <Toolbar disableGutters sx={{ ...wideColumnSx, width: "100%", minHeight: 64, gap: 1 }}>
        <IconButton
          onClick={() => setMenuOpen(true)}
          aria-label="Menu"
          aria-expanded={menuOpen}
          sx={{ display: { md: "none" }, ml: -1, color: C.ink }}
        >
          <MenuIcon />
        </IconButton>
        <Box
          component={NextLink}
          href="/"
          sx={{ ...displayFontSx, fontSize: 24, color: C.ink, textDecoration: "none", lineHeight: 1, mr: 2 }}
        >
          wordly
        </Box>
        <Box sx={{ display: { xs: "none", md: "block" }, mr: "auto" }}>
          <NavLinks lang={lang} row />
        </Box>
        <Box sx={{ flex: 1, display: { md: "none" } }} />
        <LanguageSelect size="small" value={pageLang ?? chosen ?? ""} onChange={switchTo} />
        <DarkModeToggle />
        <Drawer
          open={menuOpen}
          onClose={() => setMenuOpen(false)}
          sx={{ display: { md: "none" } }}
          slotProps={{ paper: { sx: { width: 260, bgcolor: C.bg, pt: "env(safe-area-inset-top)" } } }}
        >
          <Box sx={{ ...displayFontSx, fontSize: 24, color: C.ink, px: 2.5, py: 2.25 }}>wordly</Box>
          <NavLinks lang={lang} onNavigate={() => setMenuOpen(false)} />
          <VersionChip sx={{ alignSelf: "flex-start", mt: 3, ml: 2 }} />
        </Drawer>
      </Toolbar>
    </AppBar>
  )
}

interface NavLinksProps {
  lang: string
  /** In the header bar rather than the drawer. */
  row?: boolean
  onNavigate?: () => void
}

function NavLinks({ lang, row = false, onNavigate }: NavLinksProps) {
  const path = usePathname().replace(/\/?$/, "/")
  const links = [
    {
      href: `/${lang}/`,
      label: "Dictionary",
      active: path === `/${lang}/` || path.startsWith(`/${lang}/word`) || path.startsWith(`/${lang}/lookup`),
    },
    { href: `/${lang}/translate/`, label: "Translate", active: path.startsWith(`/${lang}/translate`) },
    { href: "/daily/", label: "Today", active: path === "/daily/" },
    { href: `/${lang}/basics/`, label: "Basics", active: path.startsWith(`/${lang}/basics`) },
    { href: `/${lang}/settings/`, label: "Settings", active: path.startsWith(`/${lang}/settings`) },
  ]
  return (
    <Box component="nav" aria-label="Main">
      <Box
        component="ul"
        sx={{ listStyle: "none", m: 0, p: row ? 0 : "0 12px", display: row ? "flex" : "grid", gap: 0.5 }}
      >
        {links.map((l) => (
          <li key={l.href}>
            <Box
              component={NextLink}
              href={l.href}
              onClick={onNavigate}
              aria-current={l.active ? "page" : undefined}
              sx={{
                display: "block",
                px: row ? 1.5 : 2,
                py: row ? 0.75 : 1.25,
                borderRadius: 999,
                fontSize: row ? 15 : 17,
                fontWeight: 500,
                color: C.muted,
                textDecoration: "none",
                transition: "background-color .2s ease, color .2s ease, box-shadow .2s ease",
                "&:hover": { color: C.ink, bgcolor: C.line },
                "&[aria-current=page]": { color: C.ink, fontWeight: 600, bgcolor: C.surface, boxShadow: C.shadow },
              }}
            >
              {l.label}
            </Box>
          </li>
        ))}
      </Box>
    </Box>
  )
}

function MenuIcon() {
  return (
    <SvgIcon sx={{ fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round" }}>
      <path d="M4 7h16M4 12h16M4 17h16" />
    </SvgIcon>
  )
}
