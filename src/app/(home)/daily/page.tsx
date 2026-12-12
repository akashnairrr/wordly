import Box from "@mui/material/Box"
import { DailyView } from "./daily-view"

export const metadata = { title: "Today's words · Wordly" }

export default function Daily() {
  return (
    <Box
      sx={{
        maxWidth: 720,
        mx: "auto",
        pb: { xs: "calc(100px + env(safe-area-inset-bottom))", md: "calc(56px + env(safe-area-inset-bottom))" },
      }}
    >
      <DailyView />
    </Box>
  )
}
