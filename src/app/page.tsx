import Box from "@mui/material/Box"
import Typography from "@mui/material/Typography"
import { Header } from "@/components/header"
import { TextLink } from "@/components/links"
import { VersionChip } from "@/components/version-chip"
import { C, columnSx, labelSx } from "@/theme"
import { DailyPreview, HomeSearch, LanguageList } from "./home-widgets"

export default function Home() {
  return (
    <>
      <Header />
      <Box component="main" sx={{ ...columnSx, pb: 8 }}>
        <Box component="section" sx={{ pt: { xs: 5, sm: 9 }, pb: { xs: 4, sm: 6 }, textAlign: { sm: "center" } }}>
          <Typography variant="h1" sx={{ fontSize: "clamp(40px, 8vw, 68px)", maxWidth: "14ch", mx: { sm: "auto" } }}>
            Look up any word.
          </Typography>
          <Box component="p" sx={{ fontSize: 19, maxWidth: "48ch", mt: 2, mb: 4, mx: { sm: "auto" }, color: C.muted }}>
            A word bank for five languages: meanings, synonyms, opposites, forms, native pronunciation and real
            sentences. Type in the language or in English.
          </Box>
          <Box sx={{ maxWidth: 680, mx: "auto" }}>
            <HomeSearch />
          </Box>
        </Box>

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "minmax(0, 1fr)", md: "minmax(0, 1.1fr) minmax(0, 1fr)" },
            gap: 3,
            alignItems: "start",
          }}
        >
          <DailyPreview />
          <Box component="section">
            <Box sx={{ ...labelSx, mb: 1.5 }}>Dictionaries</Box>
            <LanguageList />
          </Box>
        </Box>

        <Typography variant="body2" sx={{ mt: 6, textAlign: "center" }}>
          <TextLink href="/about/">Data sources & credits</TextLink> ·{" "}
          <TextLink href="/changelog/">What&apos;s new</TextLink> <VersionChip sx={{ ml: 0.5 }} />
        </Typography>
      </Box>
    </>
  )
}
