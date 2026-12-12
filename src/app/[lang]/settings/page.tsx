import { SettingsView } from "./settings-view"

export default async function SettingsPage({ params }: PageProps<"/[lang]/settings">) {
  const { lang } = await params
  return <SettingsView lang={lang} />
}
