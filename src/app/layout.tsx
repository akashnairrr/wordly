import type { Metadata, Viewport } from "next"
import { Fraunces, Inter } from "next/font/google"
import InitColorSchemeScript from "@mui/material/InitColorSchemeScript"
import { ThemeRegistry } from "@/components/theme-registry"
import { LIGHT } from "@/theme"
import "./globals.css"

const display = Fraunces({
  subsets: ["latin", "latin-ext"],
  axes: ["SOFT", "WONK", "opsz"],
  variable: "--font-display",
})
const body = Inter({ subsets: ["latin", "latin-ext", "cyrillic"], variable: "--font-body" })

export const metadata: Metadata = {
  title: "Wordly",
  // Light by default, like the page; TabIcon swaps it when the app is switched to dark.
  icons: { icon: { url: `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/icon-light.svg`, type: "image/svg+xml" } },
  description:
    "A word bank for Spanish, French, German, Italian and Russian: meanings, synonyms, translations, pronunciation and real sentences, plus five new words every day.",
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  // Light by default; switching to dark with the toggle changes the page, not the browser bar.
  themeColor: LIGHT.bg,
  colorScheme: "light dark",
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // The init script sets the light / dark class before React hydrates.
    <html lang="en" className={`${display.variable} ${body.variable}`} suppressHydrationWarning>
      <body>
        <InitColorSchemeScript attribute="class" defaultMode="light" />
        <ThemeRegistry>{children}</ThemeRegistry>
      </body>
    </html>
  )
}
