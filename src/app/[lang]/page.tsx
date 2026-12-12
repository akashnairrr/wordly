import Skeleton from "@mui/material/Skeleton"
import { Suspense } from "react"
import { DictionaryView } from "./dictionary-view"

export default async function Dictionary({ params }: PageProps<"/[lang]">) {
  const { lang } = await params
  // DictionaryView reads ?q= from the URL, which needs a Suspense boundary when prerendered.
  return (
    <Suspense fallback={<Skeleton sx={{ mt: 3, minHeight: 480 }} />}>
      <DictionaryView lang={lang} />
    </Suspense>
  )
}
