import Box from "@mui/material/Box"
import Typography from "@mui/material/Typography"
import { TextLink } from "@/components/links"
import { VersionChip } from "@/components/version-chip"
import { C } from "@/theme"
import { HomeSearch } from "./home-widgets"

export default function Home() {
  return (
    <>
      <Box component="section" sx={{ pt: { xs: 7, sm: 12 }, pb: 6, textAlign: "center" }}>
        <Typography variant="h1" sx={{ fontSize: "clamp(40px, 8vw, 68px)", maxWidth: "14ch", mx: "auto" }}>
          Look up any word.
        </Typography>
        <Box
          component="p"
          sx={{ fontSize: { xs: 17, sm: 19 }, maxWidth: "44ch", mt: 2, mb: 4, mx: "auto", color: C.muted }}
        >
          Meanings, synonyms, forms, pronunciation and real sentences in five languages. Type in the language or in
          English.
        </Box>
        <Box sx={{ maxWidth: 680, mx: "auto" }}>
          <HomeSearch />
        </Box>
      </Box>
      <Typography variant="body2" sx={{ mt: { xs: 4, sm: 10 }, textAlign: "center" }}>
        <TextLink href="/about/">Data sources & credits</TextLink> ·{" "}
        <TextLink href="/changelog/">What&apos;s new</TextLink> <VersionChip sx={{ ml: 0.5 }} />
      </Typography>
    </>
  )
}
