"use client"

import { useRef, useState } from "react"
import { Bold, Heading2, Heading3, Italic, Link2, List, ListOrdered, Quote } from "lucide-react"
import { Textarea } from "@/components/ui/textarea"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { Markdown } from "@/components/markdown"

const TOOLS = [
  { Icon: Heading2, label: "Titre", before: "\n## ", after: "" },
  { Icon: Heading3, label: "Sous-titre", before: "\n### ", after: "" },
  { Icon: Bold, label: "Gras", before: "**", after: "**" },
  { Icon: Italic, label: "Italique", before: "*", after: "*" },
  { Icon: List, label: "Liste", before: "\n- ", after: "" },
  { Icon: ListOrdered, label: "Liste numérotée", before: "\n1. ", after: "" },
  { Icon: Quote, label: "Citation", before: "\n> ", after: "" },
  { Icon: Link2, label: "Lien", before: "[", after: "](https://)" },
]

/** Éditeur de texte riche simple (Markdown) avec barre d'outils et aperçu. */
export function MarkdownEditor({ name, defaultValue = "", rows = 16 }: { name: string; defaultValue?: string; rows?: number }) {
  const [value, setValue] = useState(defaultValue)
  const ref = useRef<HTMLTextAreaElement>(null)

  function apply(before: string, after: string) {
    const el = ref.current
    if (!el) return
    const { selectionStart: s, selectionEnd: e } = el
    const sel = value.slice(s, e) || "texte"
    const next = value.slice(0, s) + before + sel + after + value.slice(e)
    setValue(next)
    requestAnimationFrame(() => {
      el.focus()
      el.setSelectionRange(s + before.length, s + before.length + sel.length)
    })
  }

  return (
    <Tabs defaultValue="write">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <TabsList>
          <TabsTrigger value="write">Rédiger</TabsTrigger>
          <TabsTrigger value="preview">Aperçu</TabsTrigger>
        </TabsList>
        <div className="flex flex-wrap gap-0.5">
          {TOOLS.map(({ Icon, label, before, after }) => (
            <Button key={label} type="button" variant="ghost" size="icon" className="size-8" title={label} aria-label={label} onClick={() => apply(before, after)}>
              <Icon className="size-4" />
            </Button>
          ))}
        </div>
      </div>
      <TabsContent value="write" forceMount className="data-[state=inactive]:hidden">
        <Textarea ref={ref} name={name} value={value} onChange={(e) => setValue(e.target.value)} rows={rows} className="font-mono text-sm" />
        <p className="mt-1 text-xs text-muted-foreground">Mise en forme Markdown : ## Titre, **gras**, *italique*, - liste, [lien](https://…)</p>
      </TabsContent>
      <TabsContent value="preview">
        <div className="min-h-64 rounded-md border bg-white p-5">{value.trim() ? <Markdown>{value}</Markdown> : <p className="text-sm text-muted-foreground">Rien à afficher.</p>}</div>
      </TabsContent>
    </Tabs>
  )
}
