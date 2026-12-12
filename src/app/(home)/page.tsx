import Box from "@mui/material/Box"
import Typography from "@mui/material/Typography"
import { TextLink } from "@/components/links"
import { VersionChip } from "@/components/version-chip"
import { C } from "@/theme"
import { HomeSearch } from "./home-widgets"

export default function Home() {
  return (
    // One screen tall: the search sits in the middle (a little above centre), the links at the very bottom.
    <Box
      sx={{
        minHeight: {
          // Phones also have the tab bar at the bottom.
          xs: "calc(100dvh - 57px - 62px - env(safe-area-inset-top) - env(safe-area-inset-bottom))",
          md: "calc(100dvh - 65px - env(safe-area-inset-top))",
        },
        display: "flex",
        flexDirection: "column",
      }}
    >
      <Box
        component="section"
        sx={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          pt: 4,
          pb: { xs: 6, sm: 10 },
          textAlign: "center",
        }}
      >
        <Typography variant="h1" sx={{ fontSize: "clamp(40px, 7vw, 88px)", maxWidth: "16ch", mx: "auto" }}>
          Look up any word.
        </Typography>
        <Box
          component="p"
          sx={{ fontSize: { xs: 17, sm: 20 }, maxWidth: "52ch", mt: 2.5, mb: 5, mx: "auto", color: C.muted }}
        >
          Meanings, synonyms, forms, pronunciation and real sentences in five languages. Type in the language or in
          English.
        </Box>
        <Box sx={{ width: "100%", maxWidth: 820, mx: "auto" }}>
          <HomeSearch />
        </Box>
      </Box>
      <Typography
        variant="body2"
        component="footer"
        sx={{ py: 3, pb: { xs: 2, md: "calc(24px + env(safe-area-inset-bottom))" }, textAlign: "center" }}
      >
        <TextLink href="/about/">Data sources & credits</TextLink> ·{" "}
        <TextLink href="/changelog/">What&apos;s new</TextLink> <VersionChip sx={{ ml: 0.5 }} />
      </Typography>
    </Box>
  )
}
