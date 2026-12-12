import Box from "@mui/material/Box"

/**
 * Fades and lifts each page in as it opens. Used by route templates, which mount fresh on every navigation, so the
 * header and menu stay put while the page below changes.
 */
export function PageTransition({ children }: { children: React.ReactNode }) {
  return (
    <Box
      sx={{
        animation: "wordly-page-in 320ms cubic-bezier(0.2, 0.8, 0.2, 1) both",
        "@keyframes wordly-page-in": {
          from: { opacity: 0, transform: "translateY(10px)" },
          to: { opacity: 1, transform: "none" },
        },
        "@media (prefers-reduced-motion: reduce)": { animation: "wordly-fade 150ms ease both" },
        "@keyframes wordly-fade": { from: { opacity: 0 }, to: { opacity: 1 } },
      }}
    >
      {children}
    </Box>
  )
}
