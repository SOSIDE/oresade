import type { Metadata } from "next"
import { PageHeader } from "@/components/console/page-header"
import { getSettings } from "@/lib/settings"
import { SettingsForm } from "./settings-form"

export const metadata: Metadata = { title: "Paramètres du site" }

export default async function ParametresPage() {
  const settings = await getSettings()
  return (
    <>
      <PageHeader title="Paramètres du site" description="Textes, coordonnées, réseaux sociaux et carte affichés sur le site public." />
      <SettingsForm settings={settings} />
    </>
  )
}
