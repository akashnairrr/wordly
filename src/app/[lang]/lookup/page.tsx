import Skeleton from "@mui/material/Skeleton"
import { Suspense } from "react"
import { LookupView } from "./lookup-view"

export default async function LookupPage({ params }: PageProps<"/[lang]/lookup">) {
  const { lang } = await params
  // LookupView reads ?q= from the URL, which needs a Suspense boundary when prerendered.
  return (
    <Suspense fallback={<Skeleton sx={{ mt: 3, minHeight: 320 }} />}>
      <LookupView lang={lang} />
    </Suspense>
  )
}
