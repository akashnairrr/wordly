"use client"

import AppBar from "@mui/material/AppBar"
import Box from "@mui/material/Box"
import SvgIcon from "@mui/material/SvgIcon"
import Toolbar from "@mui/material/Toolbar"
import NextLink from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useEffect } from "react"
import { LANGUAGE_LIST } from "@/lib/languages"
import { useChosenLanguage } from "@/hooks/use-language"
import { C, displayFontSx, wideColumnSx, Z } from "@/theme"
import { DarkModeToggle } from "./dark-mode-toggle"
import { LanguageSelect } from "./language-select"

interface HeaderProps {
  /** The page's language; pages without one (home, Today) use the language picked last. */
  lang?: string
}

export function Header({ lang: pageLang }: HeaderProps) {
  const router = useRouter()
  const path = usePathname()
  const [chosen, choose] = useChosenLanguage()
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

  const here = path.replace(/\/?$/, "/")
  const links = [
    {
      href: `/${lang}/`,
      label: "Dictionary",
      active: here === `/${lang}/` || here.startsWith(`/${lang}/word`) || here.startsWith(`/${lang}/lookup`),
      icon: "M4 19.5V5a2 2 0 0 1 2-2h13v15H6a2 2 0 0 0-2 2 2 2 0 0 0 2 2h13",
    },
    {
      href: `/${lang}/translate/`,
      label: "Translate",
      active: here.startsWith(`/${lang}/translate`),
      icon: "M4 5h8M8 3v2m2 0c-.5 4-3 7-6 8m2-5c1 2 3 4 6 5m1 7 4-9 4 9m-6.5-3h5",
    },
    {
      href: "/daily/",
      label: "Today",
      active: here === "/daily/",
      icon: "M12 3v2m0 14v2M5 12H3m18 0h-2M6.3 6.3 4.9 4.9m14.2 14.2-1.4-1.4m0-11.4 1.4-1.4M4.9 19.1l1.4-1.4M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z",
    },
    {
      href: `/${lang}/basics/`,
      label: "Basics",
      active: here.startsWith(`/${lang}/basics`),
      icon: "M4 20 9 4h1l5 16M6 14h7m4-6h3m-1.5-1.5v3",
    },
    {
      href: `/${lang}/settings/`,
      label: "Settings",
      active: here.startsWith(`/${lang}/settings`),
      icon: "M4 6h10m4 0h2M4 12h4m4 0h8M4 18h12m4 0h0M14 4v4M8 10v4M16 16v4",
    },
  ]

  return (
    <>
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
        <Toolbar disableGutters sx={{ ...wideColumnSx, width: "100%", minHeight: { xs: 56, md: 64 }, gap: 1 }}>
          <Box
            component={NextLink}
            href="/"
            sx={{ ...displayFontSx, fontSize: 24, color: C.ink, textDecoration: "none", lineHeight: 1, mr: 2 }}
          >
            wordly
          </Box>
          <Box component="nav" aria-label="Main" sx={{ display: { xs: "none", md: "block" }, mr: "auto" }}>
            <Box component="ul" sx={{ listStyle: "none", m: 0, p: 0, display: "flex", gap: 0.5 }}>
              {links.map((l) => (
                <li key={l.href}>
                  <Box
                    component={NextLink}
                    href={l.href}
                    aria-current={l.active ? "page" : undefined}
                    sx={{
                      display: "block",
                      px: 1.5,
                      py: 0.75,
                      borderRadius: 999,
                      fontSize: 15,
                      fontWeight: 500,
                      color: C.muted,
                      textDecoration: "none",
                      transition: "background-color .2s ease, color .2s ease, box-shadow .2s ease",
                      "&:hover": { color: C.ink, bgcolor: C.line },
                      "&[aria-current=page]": {
                        color: C.ink,
                        fontWeight: 600,
                        bgcolor: C.surface,
                        boxShadow: C.shadow,
                      },
                    }}
                  >
                    {l.label}
                  </Box>
                </li>
              ))}
            </Box>
          </Box>
          <Box sx={{ flex: 1, display: { md: "none" } }} />
          <LanguageSelect size="small" value={pageLang ?? chosen ?? ""} onChange={switchTo} />
          <DarkModeToggle />
        </Toolbar>
      </AppBar>

      {/* Phones: the pages as a tab bar at the bottom, in thumb reach, instead of a menu. */}
      <Box
        component="nav"
        aria-label="Main"
        sx={{
          display: { xs: "grid", md: "none" },
          gridTemplateColumns: `repeat(${links.length}, minmax(0, 1fr))`,
          position: "fixed",
          left: 0,
          right: 0,
          bottom: 0,
          zIndex: Z.header,
          pt: 0.75,
          pb: "calc(6px + env(safe-area-inset-bottom))",
          px: "env(safe-area-inset-left)",
          bgcolor: "color-mix(in srgb, var(--c-bg) 92%, transparent)",
          backdropFilter: "saturate(1.4) blur(12px)",
          borderTop: `1px solid ${C.line}`,
        }}
      >
        {links.map((l) => (
          <Box
            key={l.href}
            component={NextLink}
            href={l.href}
            aria-current={l.active ? "page" : undefined}
            sx={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: "3px",
              minHeight: 48,
              justifyContent: "center",
              fontSize: 11,
              fontWeight: 500,
              color: C.muted,
              textDecoration: "none",
              transition: "color .2s ease",
              "& .tab-icon": {
                transition: "background-color .2s ease, transform .2s ease",
                borderRadius: 999,
                px: 1.75,
                py: 0.25,
              },
              "&[aria-current=page]": { color: C.ink, fontWeight: 600 },
              "&[aria-current=page] .tab-icon": { bgcolor: C.tintSoft, color: C.accent },
              "&:active .tab-icon": { transform: "scale(0.92)" },
            }}
          >
            <Box component="span" className="tab-icon" sx={{ display: "flex" }}>
              <TabIcon d={l.icon} />
            </Box>
            {l.label}
          </Box>
        ))}
      </Box>
    </>
  )
}

function TabIcon({ d }: { d: string }) {
  return (
    <SvgIcon
      sx={{
        fontSize: 22,
        fill: "none",
        stroke: "currentColor",
        strokeWidth: 1.8,
        strokeLinecap: "round",
        strokeLinejoin: "round",
      }}
    >
      <path d={d} />
    </SvgIcon>
  )
}
