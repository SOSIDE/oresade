"use client"

import { useActionState, useRef } from "react"
import Link from "next/link"
import type { Report } from "@prisma/client"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { FileUpload, type UploadMode } from "@/components/console/file-upload"
import { FormSection } from "@/components/console/page-header"
import { SubmitButton } from "@/components/console/ui"
import { REPORT_CATEGORY } from "@/lib/constants"
import { saveReport, type FormState } from "./actions"

export function ReportForm({
  report,
  projects,
  defaultProjectId,
  uploadMode,
}: {
  report?: Report
  projects: { id: string; title: string }[]
  defaultProjectId?: string
  uploadMode: UploadMode
}) {
  const [state, action] = useActionState<FormState, FormData>(saveReport, {})
  const titleRef = useRef<HTMLInputElement>(null)

  return (
    <form action={action} className="grid max-w-4xl gap-6">
      {report && <input type="hidden" name="id" value={report.id} />}
      <FormSection title="1. Fichier" description="PDF, Word, Excel, PowerPoint, CSV ou ZIP.">
        <FileUpload
          kind="report"
          mode={uploadMode}
          name="file"
          required
          defaultValue={report ? { url: report.fileUrl, originalName: report.originalName, size: report.size ?? undefined, mime: report.mime } : null}
          onUploaded={(u) => {
            // Propose le nom du fichier comme titre si le champ est vide
            if (titleRef.current && !titleRef.current.value) titleRef.current.value = u.originalName.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ")
          }}
        />
      </FormSection>

      <FormSection title="2. Informations">
        <div className="space-y-2"><Label htmlFor="title">Titre *</Label><Input ref={titleRef} id="title" name="title" defaultValue={report?.title} required /></div>
        <div className="space-y-2"><Label htmlFor="description">Description</Label><Textarea id="description" name="description" rows={3} defaultValue={report?.description ?? ""} /></div>
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-2">
            <Label>Catégorie</Label>
            <Select name="category" defaultValue={report?.category ?? "NARRATIF"}>
              <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
              <SelectContent>{Object.entries(REPORT_CATEGORY).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="space-y-2"><Label htmlFor="year">Année</Label><Input id="year" name="year" type="number" min={2000} max={2100} defaultValue={report?.year ?? new Date().getFullYear()} /></div>
          <div className="space-y-2">
            <Label>Visibilité</Label>
            <Select name="visibility" defaultValue={report?.visibility ?? "PUBLIC"}>
              <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="PUBLIC">Public (site web)</SelectItem>
                <SelectItem value="PRIVE">Privé (console uniquement)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className="space-y-2">
          <Label>Projet lié</Label>
          <Select name="projectId" defaultValue={report?.projectId ?? defaultProjectId ?? "none"}>
            <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="none">— Aucun (document institutionnel) —</SelectItem>
              {projects.map((p) => <SelectItem key={p.id} value={p.id}>{p.title}</SelectItem>)}
            </SelectContent>
          </Select>
          <p className="text-xs text-muted-foreground">Un rapport lié apparaît dans la fiche du projet et dans le popup de la carte.</p>
        </div>
      </FormSection>

      {state.error && <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">{state.error}</p>}
      <div className="flex gap-2">
        <SubmitButton>{report ? "Enregistrer" : "Publier le rapport"}</SubmitButton>
        <Button asChild variant="outline"><Link href="/console/rapports">Annuler</Link></Button>
      </div>
    </form>
  )
}
