"use client"

import { useRef, useState } from "react"
import Image from "next/image"
import { FileText, ImageIcon, Loader2, Trash2, Upload } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { IMAGE_EXTENSIONS, MAX_IMAGE_MB, MAX_REPORT_MB, REPORT_EXTENSIONS } from "@/lib/constants"
import { fmtSize } from "@/lib/format"

export type UploadMode = "blob" | "local"
export type Uploaded = { url: string; originalName: string; size: number; mime: string | null }

function uploadLocal(kind: string, file: File, onProgress: (p: number) => void): Promise<Uploaded> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    xhr.open("POST", "/api/upload")
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress(Math.round((e.loaded / e.total) * 100))
    xhr.onload = () => {
      try {
        const data = JSON.parse(xhr.responseText)
        if (xhr.status >= 200 && xhr.status < 300) resolve(data)
        else reject(new Error(data.error || "Échec de l'envoi"))
      } catch {
        reject(new Error("Réponse invalide du serveur"))
      }
    }
    xhr.onerror = () => reject(new Error("Erreur réseau"))
    const fd = new FormData()
    fd.append("kind", kind)
    fd.append("file", file)
    xhr.send(fd)
  })
}

async function uploadBlob(kind: string, file: File, onProgress: (p: number) => void): Promise<Uploaded> {
  const { upload } = await import("@vercel/blob/client")
  const safe = file.name.normalize("NFD").replace(/[^\w.-]+/g, "-")
  const blob = await upload(`${kind === "image" ? "images" : "rapports"}/${safe}`, file, {
    access: "public",
    handleUploadUrl: "/api/upload",
    clientPayload: kind,
    onUploadProgress: (e) => onProgress(Math.round(e.percentage)),
  })
  return { url: blob.url, originalName: file.name, size: file.size, mime: file.type || null }
}

/**
 * Champ d'envoi de fichier : envoie immédiatement le fichier (Vercel Blob ou local),
 * puis place l'URL et les métadonnées dans des champs cachés du formulaire parent.
 */
export function FileUpload({
  kind,
  mode,
  name,
  defaultValue,
  required,
  onUploaded,
}: {
  kind: "image" | "report"
  mode: UploadMode
  name: string
  defaultValue?: Partial<Uploaded> | null
  required?: boolean
  onUploaded?: (u: Uploaded) => void
}) {
  const input = useRef<HTMLInputElement>(null)
  const [file, setFile] = useState<Partial<Uploaded> | null>(defaultValue?.url ? defaultValue : null)
  const [progress, setProgress] = useState<number | null>(null)

  const exts = kind === "image" ? IMAGE_EXTENSIONS : REPORT_EXTENSIONS
  const maxMb = kind === "image" ? MAX_IMAGE_MB : MAX_REPORT_MB

  async function onPick(f?: File) {
    if (!f) return
    const ext = f.name.split(".").pop()?.toLowerCase() || ""
    if (!exts.includes(ext)) return toast.error(`Format non autorisé. Formats acceptés : ${exts.join(", ")}`)
    if (f.size > maxMb * 1024 * 1024) return toast.error(`Fichier trop volumineux (maximum ${maxMb} Mo)`)
    setProgress(0)
    try {
      const res = await (mode === "blob" ? uploadBlob : uploadLocal)(kind, f, setProgress)
      setFile(res)
      onUploaded?.(res)
      toast.success("Fichier envoyé")
    } catch (e) {
      toast.error((e as Error).message)
    } finally {
      setProgress(null)
      if (input.current) input.current.value = ""
    }
  }

  return (
    <div className="space-y-2">
      <input type="hidden" name={name} value={file?.url ?? ""} />
      {kind === "report" && (
        <>
          <input type="hidden" name={`${name}_originalName`} value={file?.originalName ?? ""} />
          <input type="hidden" name={`${name}_size`} value={file?.size ?? ""} />
          <input type="hidden" name={`${name}_mime`} value={file?.mime ?? ""} />
        </>
      )}
      <input ref={input} type="file" className="hidden" accept={exts.map((e) => `.${e}`).join(",")} onChange={(e) => onPick(e.target.files?.[0])} />

      {file?.url ? (
        <div className="flex items-center gap-3 rounded-lg border bg-muted/40 p-3">
          {kind === "image" ? (
            <div className="relative h-16 w-24 overflow-hidden rounded bg-muted"><Image src={file.url} alt="" fill sizes="96px" className="object-cover" /></div>
          ) : (
            <div className="flex size-12 items-center justify-center rounded bg-brand-light text-navy"><FileText className="size-5" /></div>
          )}
          <div className="min-w-0 flex-1 text-sm">
            <div className="truncate font-medium">{file.originalName || file.url.split("/").pop()}</div>
            {file.size ? <div className="text-xs text-muted-foreground">{fmtSize(file.size)}</div> : null}
          </div>
          <Button type="button" variant="outline" size="sm" onClick={() => input.current?.click()} disabled={progress !== null}>Remplacer</Button>
          <Button type="button" variant="ghost" size="icon" aria-label="Retirer" onClick={() => setFile(null)}><Trash2 className="text-destructive" /></Button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => input.current?.click()}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => { e.preventDefault(); onPick(e.dataTransfer.files?.[0]) }}
          disabled={progress !== null}
          className="flex w-full flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed p-6 text-sm text-muted-foreground transition hover:border-brand hover:bg-brand-light/40"
        >
          {progress !== null ? <Loader2 className="size-6 animate-spin text-brand" /> : kind === "image" ? <ImageIcon className="size-6" /> : <Upload className="size-6" />}
          <span className="font-medium text-foreground">{progress !== null ? "Envoi en cours…" : "Cliquez ou déposez un fichier ici"}</span>
          <span className="text-xs">{exts.join(", ").toUpperCase()} · max {maxMb} Mo{required ? " · obligatoire" : ""}</span>
        </button>
      )}
      {progress !== null && <Progress value={progress} />}
    </div>
  )
}
