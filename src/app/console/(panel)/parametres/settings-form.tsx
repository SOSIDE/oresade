"use client"

import { useActionState, useEffect } from "react"
import { toast } from "sonner"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { FormSection } from "@/components/console/page-header"
import { SubmitButton } from "@/components/console/ui"
import type { Settings } from "@/lib/settings"
import { saveSettings, type FormState } from "./actions"

type F = { key: keyof Settings; label: string; type?: "textarea" | "text"; hint?: string; rows?: number }

const GROUPS: { title: string; description?: string; fields: F[] }[] = [
  {
    title: "Page d'accueil",
    fields: [
      { key: "hero_title", label: "Titre principal" },
      { key: "hero_text", label: "Texte d'introduction", type: "textarea", rows: 3 },
      { key: "donate_text", label: "Texte de l'appel au soutien", type: "textarea", rows: 2 },
    ],
  },
  {
    title: "Identité",
    fields: [
      { key: "site_fullname", label: "Nom complet de l'organisation" },
      { key: "vision", label: "Vision", type: "textarea", rows: 4 },
      { key: "mission", label: "Mission", type: "textarea", rows: 4 },
      { key: "chair_name", label: "Président(e) du Conseil d'Administration" },
      { key: "coordinator_name", label: "Coordonnateur National" },
    ],
  },
  {
    title: "Coordonnées",
    fields: [
      { key: "address", label: "Adresse du siège" },
      { key: "phone", label: "Téléphone" },
      { key: "email", label: "E-mail de contact" },
    ],
  },
  {
    title: "Réseaux sociaux",
    description: "Liens complets commençant par https://. Laisser vide pour masquer.",
    fields: [
      { key: "facebook", label: "Facebook" },
      { key: "linkedin", label: "LinkedIn" },
      { key: "youtube", label: "YouTube" },
      { key: "x", label: "X (Twitter)" },
    ],
  },
  {
    title: "Carte",
    description: "Position et zoom par défaut de la carte des projets (Sud-Kivu : -2.85 / 28.75 / 8).",
    fields: [
      { key: "map_center_lat", label: "Latitude du centre" },
      { key: "map_center_lng", label: "Longitude du centre" },
      { key: "map_zoom", label: "Niveau de zoom (1-18)" },
    ],
  },
]

export function SettingsForm({ settings }: { settings: Settings }) {
  const [state, action] = useActionState<FormState, FormData>(saveSettings, {})
  useEffect(() => {
    if (state.ok) toast.success("Paramètres enregistrés")
    if (state.error) toast.error(state.error)
  }, [state])
  return (
    <form action={action} className="grid max-w-4xl gap-6">
      {GROUPS.map((g) => (
        <FormSection key={g.title} title={g.title} description={g.description}>
          <div className={g.fields.every((f) => f.type !== "textarea") ? "grid gap-4 sm:grid-cols-2" : "space-y-4"}>
            {g.fields.map((f) => (
              <div key={f.key} className="space-y-2">
                <Label htmlFor={f.key}>{f.label}</Label>
                {f.type === "textarea" ? (
                  <Textarea id={f.key} name={f.key} rows={f.rows ?? 3} defaultValue={settings[f.key]} />
                ) : (
                  <Input id={f.key} name={f.key} defaultValue={settings[f.key]} />
                )}
              </div>
            ))}
          </div>
        </FormSection>
      ))}
      <div><SubmitButton>Enregistrer les paramètres</SubmitButton></div>
    </form>
  )
}
