"use client"

import { useActionState } from "react"
import Link from "next/link"
import type { Article } from "@prisma/client"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { FileUpload, type UploadMode } from "@/components/console/file-upload"
import { MarkdownEditor } from "@/components/console/markdown-editor"
import { FormSection } from "@/components/console/page-header"
import { SubmitButton } from "@/components/console/ui"
import { ARTICLE_CATEGORIES } from "@/lib/constants"
import { saveArticle, type FormState } from "./actions"

// Affiche la date à l'heure de Bukavu (UTC+2)
const toLocalInput = (d?: Date | null) => (d ? new Date(new Date(d).getTime() + 2 * 3600_000).toISOString().slice(0, 16) : "")

export function ArticleForm({ article, uploadMode }: { article?: Article; uploadMode: UploadMode }) {
  const [state, action] = useActionState<FormState, FormData>(saveArticle, {})
  return (
    <form action={action} className="grid gap-6 lg:grid-cols-[1fr_320px]">
      {article && <input type="hidden" name="id" value={article.id} />}
      <div className="space-y-6">
        <FormSection title="Contenu">
          <div className="space-y-2"><Label htmlFor="title">Titre *</Label><Input id="title" name="title" defaultValue={article?.title} required /></div>
          <div className="space-y-2"><Label htmlFor="excerpt">Chapeau / résumé</Label><Textarea id="excerpt" name="excerpt" rows={3} defaultValue={article?.excerpt ?? ""} placeholder="Deux ou trois phrases affichées dans les listes et en tête d'article." /></div>
          <div className="space-y-2"><Label>Corps de l'article</Label><MarkdownEditor name="body" defaultValue={article?.body} /></div>
        </FormSection>
      </div>
      <div className="space-y-6">
        <FormSection title="Publication">
          <div className="space-y-2">
            <Label>Statut</Label>
            <Select name="status" defaultValue={article?.status ?? "DRAFT"}>
              <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
              <SelectContent><SelectItem value="DRAFT">Brouillon</SelectItem><SelectItem value="PUBLISHED">Publié</SelectItem></SelectContent>
            </Select>
          </div>
          <div className="space-y-2"><Label htmlFor="publishedAt">Date de publication</Label><Input id="publishedAt" name="publishedAt" type="datetime-local" defaultValue={toLocalInput(article?.publishedAt)} /><p className="text-xs text-muted-foreground">Heure de Bukavu. Vide = maintenant ; une date future programme la publication.</p></div>
          <div className="space-y-2">
            <Label>Catégorie</Label>
            <Select name="category" defaultValue={article?.category ?? ARTICLE_CATEGORIES[0]}>
              <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
              <SelectContent>{ARTICLE_CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="space-y-2"><Label htmlFor="slug">Adresse (slug)</Label><Input id="slug" name="slug" defaultValue={article?.slug} placeholder="générée depuis le titre" /></div>
        </FormSection>
        <FormSection title="Image de couverture">
          <FileUpload kind="image" mode={uploadMode} name="coverUrl" defaultValue={article?.coverUrl ? { url: article.coverUrl } : null} />
        </FormSection>
        {state.error && <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">{state.error}</p>}
        <div className="flex gap-2">
          <SubmitButton />
          <Button asChild variant="outline"><Link href="/console/articles">Annuler</Link></Button>
        </div>
      </div>
    </form>
  )
}
