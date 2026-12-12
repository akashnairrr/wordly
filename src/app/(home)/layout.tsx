import Box from "@mui/material/Box"
import { Header } from "@/components/header"
import { columnSx } from "@/theme"

/** Pages without a language in their address (home, Today): the header, then the page. */
export default function HomeLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <Header />
      <Box component="main" sx={{ ...columnSx, pb: "calc(56px + env(safe-area-inset-bottom))" }}>
        {children}
      </Box>
    </>
  )
}
