"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { z } from "zod"
import { prisma } from "@/lib/prisma"
import { requireUser } from "@/lib/auth"
import { deleteStoredFile, isOurImage } from "@/lib/storage"
import { toSlug } from "@/lib/format"

export type FormState = { error?: string }

const schema = z.object({
  id: z.string().optional(),
  title: z.string().trim().min(3, "Le titre est trop court").max(200),
  slug: z.string().trim().max(90).optional(),
  category: z.string().trim().min(1).max(60),
  excerpt: z.string().trim().max(400).optional(),
  body: z.string().max(100_000).default(""),
  coverUrl: z.string().trim().optional(),
  status: z.enum(["DRAFT", "PUBLISHED"]),
  publishedAt: z.string().optional(),
})

async function uniqueSlug(base: string, id?: string) {
  let slug = toSlug(base)
  for (let i = 2; await prisma.article.findFirst({ where: { slug, NOT: id ? { id } : undefined } }); i++) slug = `${toSlug(base)}-${i}`
  return slug
}

export async function saveArticle(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser()
  const parsed = schema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) return { error: parsed.error.issues[0].message }
  const d = parsed.data
  if (!isOurImage(d.coverUrl)) return { error: "Image de couverture invalide" }
  const existing = d.id ? await prisma.article.findUnique({ where: { id: d.id } }) : null
  if (d.id && !existing) return { error: "Article introuvable" }

  // Les dates saisies sont à l'heure de Bukavu (UTC+2, sans heure d'été)
  const typed = d.publishedAt ? new Date(`${d.publishedAt}:00+02:00`) : null
  if (typed && isNaN(typed.getTime())) return { error: "Date de publication invalide" }
  const publishedAt = d.status === "PUBLISHED" ? typed ?? existing?.publishedAt ?? new Date() : typed
  const data = {
    title: d.title,
    slug: await uniqueSlug(d.slug || d.title, d.id),
    category: d.category,
    excerpt: d.excerpt || null,
    body: d.body,
    coverUrl: d.coverUrl || null,
    status: d.status,
    publishedAt,
  }
  const saved = existing
    ? await prisma.article.update({ where: { id: existing.id }, data })
    : await prisma.article.create({ data: { ...data, authorId: user.id } })

  if (existing?.coverUrl && existing.coverUrl !== saved.coverUrl) await deleteStoredFile(existing.coverUrl)
  revalidatePath("/", "layout")
  redirect(`/console/articles?ok=${encodeURIComponent(existing ? "Article mis à jour" : "Article créé")}`)
}

export async function deleteArticle(id: string) {
  await requireUser()
  const a = await prisma.article.delete({ where: { id } }).catch(() => null)
  if (!a) return { error: "Article introuvable" }
  await deleteStoredFile(a.coverUrl)
  revalidatePath("/", "layout")
}
