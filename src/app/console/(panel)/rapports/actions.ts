"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { z } from "zod"
import { prisma } from "@/lib/prisma"
import { requireUser } from "@/lib/auth"
import { deleteStoredFile } from "@/lib/storage"
import { REPORT_EXTENSIONS } from "@/lib/constants"

export type FormState = { error?: string }

const schema = z.object({
  id: z.string().optional(),
  title: z.string().trim().min(3, "Titre trop court").max(200),
  description: z.string().trim().max(1000).optional().transform((v) => v || null),
  category: z.enum(["ANNUEL", "NARRATIF", "FINANCIER", "AUDIT", "EVALUATION", "INSTITUTIONNEL", "AUTRE"]),
  year: z.preprocess((v) => (v ? Number(v) : undefined), z.number().int().min(2000).max(2100).optional()),
  projectId: z.string().optional().transform((v) => (v && v !== "none" ? v : null)),
  visibility: z.enum(["PUBLIC", "PRIVE"]),
  file: z.string().min(1, "Veuillez envoyer un fichier"),
  file_originalName: z.string().min(1).max(255),
  file_size: z.preprocess((v) => (v ? Number(v) : undefined), z.number().int().nonnegative().optional()),
  file_mime: z.string().max(150).optional(),
})

// N'accepte que des adresses produites par notre propre envoi
const isOurFile = (url: string) => url.startsWith("local:reports/") || /^https:\/\/[^/]+\.public\.blob\.vercel-storage\.com\/rapports\//.test(url)

export async function saveReport(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser()
  const parsed = schema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) return { error: parsed.error.issues[0].message }
  const d = parsed.data
  if (!isOurFile(d.file)) return { error: "Fichier invalide" }
  const ext = d.file_originalName.split(".").pop()?.toLowerCase() || ""
  if (!REPORT_EXTENSIONS.includes(ext)) return { error: "Format de fichier non autorisé" }
  if (d.projectId && !(await prisma.project.findUnique({ where: { id: d.projectId }, select: { id: true } }))) return { error: "Projet introuvable" }

  const data = {
    title: d.title,
    description: d.description,
    category: d.category,
    year: d.year ?? null,
    projectId: d.projectId,
    visibility: d.visibility,
    fileUrl: d.file,
    originalName: d.file_originalName,
    size: d.file_size ?? null,
    mime: d.file_mime || null,
  }
  const existing = d.id ? await prisma.report.findUnique({ where: { id: d.id } }) : null
  if (d.id && !existing) return { error: "Rapport introuvable" }
  if (existing) {
    await prisma.report.update({ where: { id: existing.id }, data })
    if (existing.fileUrl !== d.file) await deleteStoredFile(existing.fileUrl)
  } else {
    await prisma.report.create({ data: { ...data, uploadedById: user.id } })
  }
  revalidatePath("/", "layout")
  redirect(`/console/rapports?ok=${encodeURIComponent(existing ? "Rapport mis à jour" : "Rapport publié")}`)
}

export async function deleteReport(id: string) {
  await requireUser()
  const r = await prisma.report.delete({ where: { id } }).catch(() => null)
  if (!r) return { error: "Rapport introuvable" }
  await deleteStoredFile(r.fileUrl)
  revalidatePath("/", "layout")
}
