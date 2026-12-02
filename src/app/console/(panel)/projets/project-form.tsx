"use client"

import { useActionState, useState } from "react"
import Link from "next/link"
import { MapPin } from "lucide-react"
import type { Domain, Project } from "@prisma/client"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { LocationPicker } from "@/components/map"
import { FileUpload, type UploadMode } from "@/components/console/file-upload"
import { MarkdownEditor } from "@/components/console/markdown-editor"
import { FormSection } from "@/components/console/page-header"
import { SubmitButton } from "@/components/console/ui"
import { DOMAINS, DOMAIN_KEYS, PROJECT_STATUS, TERRITORIES } from "@/lib/constants"
import { toDateInput } from "@/lib/format"
import { saveProject, type FormState } from "./actions"

const Field = ({ id, label, children, hint }: { id?: string; label: string; children: React.ReactNode; hint?: string }) => (
  <div className="space-y-2">
    <Label htmlFor={id}>{label}</Label>
    {children}
    {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
  </div>
)

export function ProjectForm({ project, uploadMode }: { project?: Project; uploadMode: UploadMode }) {
  const [state, action] = useActionState<FormState, FormData>(saveProject, {})
  const [domain, setDomain] = useState<Domain | "">(project?.domain ?? "")
  const [lat, setLat] = useState<string>(project?.lat?.toString() ?? "")
  const [lng, setLng] = useState<string>(project?.lng?.toString() ?? "")
  const [published, setPublished] = useState(project?.published ?? true)
  const latN = lat === "" ? null : Number(lat)
  const lngN = lng === "" ? null : Number(lng)
  const validPoint = latN != null && lngN != null && !isNaN(latN) && !isNaN(lngN)

  return (
    <form action={action} className="grid gap-6 lg:grid-cols-[1fr_340px]">
      {project && <input type="hidden" name="id" value={project.id} />}
      <div className="min-w-0 space-y-6">
        <FormSection title="Identification">
          <Field id="title" label="Titre du projet *"><Input id="title" name="title" defaultValue={project?.title} required /></Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Domaine *">
              <Select name="domain" value={domain} onValueChange={(v) => setDomain(v as Domain)} required>
                <SelectTrigger className="w-full"><SelectValue placeholder="Choisir un domaine" /></SelectTrigger>
                <SelectContent>{DOMAIN_KEYS.map((k) => <SelectItem key={k} value={k}><span className="mr-1 inline-block size-2.5 rounded-full" style={{ background: DOMAINS[k].color }} />{DOMAINS[k].label}</SelectItem>)}</SelectContent>
              </Select>
            </Field>
            <Field label="Statut">
              <Select name="status" defaultValue={project?.status ?? "EN_COURS"}>
                <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                <SelectContent>{Object.entries(PROJECT_STATUS).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}</SelectContent>
              </Select>
            </Field>
            <Field id="code" label="Code projet"><Input id="code" name="code" defaultValue={project?.code ?? ""} placeholder="ex. ORE-EDU-2027-01" /></Field>
            <Field id="slug" label="Adresse (slug)"><Input id="slug" name="slug" defaultValue={project?.slug} placeholder="générée depuis le titre" /></Field>
          </div>
          <Field id="summary" label="Résumé" hint="Affiché sur les cartes et dans les popups (500 caractères max)."><Textarea id="summary" name="summary" rows={3} defaultValue={project?.summary ?? ""} maxLength={500} /></Field>
          <Field label="Description détaillée"><MarkdownEditor name="description" defaultValue={project?.description} rows={12} /></Field>
        </FormSection>

        <FormSection title="Localisation sur la carte" description="Cliquez sur la carte pour placer le projet, ou saisissez les coordonnées GPS.">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Territoire">
              <Select name="territory" defaultValue={project?.territory ?? undefined}>
                <SelectTrigger className="w-full"><SelectValue placeholder="Choisir" /></SelectTrigger>
                <SelectContent>{TERRITORIES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
              </Select>
            </Field>
            <Field id="locationName" label="Lieu (localité, groupement, école…)"><Input id="locationName" name="locationName" defaultValue={project?.locationName ?? ""} /></Field>
            <Field id="lat" label="Latitude"><Input id="lat" name="lat" inputMode="decimal" value={lat} onChange={(e) => setLat(e.target.value)} placeholder="-2.5083" /></Field>
            <Field id="lng" label="Longitude"><Input id="lng" name="lng" inputMode="decimal" value={lng} onChange={(e) => setLng(e.target.value)} placeholder="28.8608" /></Field>
          </div>
          <LocationPicker lat={validPoint ? latN : null} lng={validPoint ? lngN : null} color={domain ? DOMAINS[domain].color : undefined} onPick={(a, b) => { setLat(String(a)); setLng(String(b)) }} />
          <p className="flex items-center gap-1 text-xs text-muted-foreground"><MapPin className="size-3.5" />{validPoint ? `Point placé : ${latN}, ${lngN}` : "Aucun point : le projet n'apparaîtra pas sur la carte publique."}</p>
        </FormSection>

        <FormSection title="Données du projet">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="startDate" label="Date de début"><Input id="startDate" name="startDate" type="date" defaultValue={toDateInput(project?.startDate)} /></Field>
            <Field id="endDate" label="Date de fin"><Input id="endDate" name="endDate" type="date" defaultValue={toDateInput(project?.endDate)} /></Field>
            <Field id="budget" label="Budget"><Input id="budget" name="budget" inputMode="decimal" defaultValue={project?.budget ?? ""} /></Field>
            <Field id="currency" label="Devise"><Input id="currency" name="currency" defaultValue={project?.currency ?? "USD"} maxLength={3} /></Field>
            <Field id="donor" label="Bailleur(s) de fonds"><Input id="donor" name="donor" defaultValue={project?.donor ?? ""} /></Field>
            <Field id="partners" label="Partenaires de mise en œuvre"><Input id="partners" name="partners" defaultValue={project?.partners ?? ""} /></Field>
            <Field id="beneficiariesTarget" label="Bénéficiaires visés"><Input id="beneficiariesTarget" name="beneficiariesTarget" type="number" min={0} defaultValue={project?.beneficiariesTarget ?? ""} /></Field>
            <Field id="beneficiariesReached" label="Bénéficiaires atteints"><Input id="beneficiariesReached" name="beneficiariesReached" type="number" min={0} defaultValue={project?.beneficiariesReached ?? ""} /></Field>
            <Field id="womenPct" label="Part de femmes (%)"><Input id="womenPct" name="womenPct" type="number" min={0} max={100} defaultValue={project?.womenPct ?? ""} /></Field>
          </div>
        </FormSection>
      </div>

      <div className="space-y-6">
        <FormSection title="Publication">
          <input type="hidden" name="published" value={published ? "on" : ""} />
          <div className="flex items-center justify-between gap-3">
            <Label htmlFor="pub">Visible sur le site public</Label>
            <Switch id="pub" checked={published} onCheckedChange={setPublished} />
          </div>
        </FormSection>
        <FormSection title="Photo de couverture">
          <FileUpload kind="image" mode={uploadMode} name="coverUrl" defaultValue={project?.coverUrl ? { url: project.coverUrl } : null} />
        </FormSection>
        {state.error && <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">{state.error}</p>}
        <div className="flex gap-2">
          <SubmitButton />
          <Button asChild variant="outline"><Link href="/console/projets">Annuler</Link></Button>
        </div>
        {project && (
          <p className="text-xs text-muted-foreground">
            Pour joindre un rapport à ce projet : <Link href={`/console/rapports/nouveau?projet=${project.id}`} className="text-brand-dark underline">envoyer un rapport</Link>.
          </p>
        )}
      </div>
    </form>
  )
}
