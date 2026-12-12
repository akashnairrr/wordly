import Box from "@mui/material/Box"

/**
 * Fades each page in as it opens. Opacity only: moving the page (even a few pixels) made the layout look like it
 * jumped. Used by route templates, which mount fresh on every navigation, so the header stays put.
 */
export function PageTransition({ children }: { children: React.ReactNode }) {
  return (
    <Box
      sx={{
        animation: "wordly-page-in 220ms ease-out both",
        "@keyframes wordly-page-in": { from: { opacity: 0 }, to: { opacity: 1 } },
        "@media (prefers-reduced-motion: reduce)": { animation: "none" },
      }}
    >
      {children}
    </Box>
  )
}
