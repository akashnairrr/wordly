import Box from "@mui/material/Box"
import { Header } from "@/components/header"
import { columnSx } from "@/theme"
import { DailyView } from "./daily-view"

export const metadata = { title: "Today's words · Wordly" }

export default function Daily() {
  return (
    <>
      <Header />
      <Box component="main" sx={{ ...columnSx, maxWidth: 720, pb: "calc(56px + env(safe-area-inset-bottom))" }}>
        <DailyView />
      </Box>
    </>
  )
}
