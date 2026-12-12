import { PageTransition } from "@/components/page-transition"

// A template (unlike a layout) mounts fresh on each navigation, so every page animates in.
export default function Template({ children }: { children: React.ReactNode }) {
  return <PageTransition>{children}</PageTransition>
}
