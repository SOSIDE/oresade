"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { z } from "zod"
import { prisma } from "@/lib/prisma"
import { requireUser } from "@/lib/auth"
import { deleteStoredFile, isOurImage } from "@/lib/storage"
import { toSlug } from "@/lib/format"

export type FormState = { error?: string }

const optNum = (min: number, max: number) =>
  z.preprocess((v) => (v === "" || v == null ? undefined : Number(String(v).replace(",", ".").replace(/\s/g, ""))), z.number().min(min).max(max).optional())
const optInt = (min: number, max: number) => optNum(min, max).refine((v) => v === undefined || Number.isInteger(v), "Nombre entier attendu")
const optDate = z.preprocess((v) => (v ? new Date(String(v)) : undefined), z.date().optional())
const optStr = (max: number) => z.string().trim().max(max).optional().transform((v) => v || null)

const schema = z
  .object({
    id: z.string().optional(),
    title: z.string().trim().min(3, "Titre trop court").max(200),
    slug: z.string().trim().max(90).optional(),
    code: optStr(40),
    domain: z.enum(["EDUCATION", "SANTE", "AGRO", "AVEC", "ENVIRONNEMENT"], { message: "Domaine requis" }),
    status: z.enum(["PLANIFIE", "EN_COURS", "TERMINE"]),
    summary: optStr(500),
    description: z.string().max(100_000).default(""),
    territory: optStr(80),
    locationName: optStr(120),
    lat: optNum(-90, 90),
    lng: optNum(-180, 180),
    startDate: optDate,
    endDate: optDate,
    budget: optNum(0, 1e10),
    currency: z.string().trim().min(3).max(3).default("USD"),
    donor: optStr(200),
    partners: optStr(300),
    beneficiariesTarget: optInt(0, 1e8),
    beneficiariesReached: optInt(0, 1e8),
    womenPct: optInt(0, 100),
    coverUrl: optStr(500),
    published: z.preprocess((v) => v === "on" || v === "true", z.boolean()),
  })
  .refine((d) => (d.lat == null) === (d.lng == null), { message: "Indiquez la latitude ET la longitude (ou aucune des deux)" })
  .refine((d) => !d.startDate || !d.endDate || d.endDate >= d.startDate, { message: "La date de fin doit suivre la date de début" })

async function uniqueSlug(base: string, id?: string) {
  let slug = toSlug(base)
  for (let i = 2; await prisma.project.findFirst({ where: { slug, NOT: id ? { id } : undefined } }); i++) slug = `${toSlug(base)}-${i}`
  return slug
}

export async function saveProject(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireUser()
  const parsed = schema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) return { error: parsed.error.issues[0].message }
  const { id, slug, ...d } = parsed.data
  if (!isOurImage(d.coverUrl)) return { error: "Image de couverture invalide" }
  const existing = id ? await prisma.project.findUnique({ where: { id } }) : null
  if (id && !existing) return { error: "Projet introuvable" }

  const data = {
    ...d,
    slug: await uniqueSlug(slug || d.title, id),
    lat: d.lat ?? null,
    lng: d.lng ?? null,
    startDate: d.startDate ?? null,
    endDate: d.endDate ?? null,
    budget: d.budget ?? null,
    beneficiariesTarget: d.beneficiariesTarget ?? null,
    beneficiariesReached: d.beneficiariesReached ?? null,
    womenPct: d.womenPct ?? null,
    currency: d.currency.toUpperCase(),
  }
  const saved = existing ? await prisma.project.update({ where: { id: existing.id }, data }) : await prisma.project.create({ data })
  if (existing?.coverUrl && existing.coverUrl !== saved.coverUrl) await deleteStoredFile(existing.coverUrl)
  revalidatePath("/", "layout")
  redirect(`/console/projets?ok=${encodeURIComponent(existing ? "Projet mis à jour" : "Projet créé")}`)
}

export async function deleteProject(id: string) {
  await requireUser()
  const p = await prisma.project.delete({ where: { id } }).catch(() => null)
  if (!p) return { error: "Projet introuvable" }
  await deleteStoredFile(p.coverUrl)
  revalidatePath("/", "layout")
}
