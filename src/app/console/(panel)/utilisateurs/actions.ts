"use server"

import bcrypt from "bcryptjs"
import { revalidatePath } from "next/cache"
import { z } from "zod"
import { prisma } from "@/lib/prisma"
import { requireAdmin, requireUser } from "@/lib/auth"

export type FormState = { error?: string; ok?: string }

const userSchema = z.object({
  name: z.string().trim().min(2, "Nom trop court").max(120),
  email: z.string().trim().toLowerCase().email("E-mail invalide"),
  role: z.enum(["ADMIN", "EDITOR"]),
  password: z.string().min(10, "Mot de passe : 10 caractères minimum"),
})

export async function createUser(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin()
  const parsed = userSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) return { error: parsed.error.issues[0].message }
  const { password, ...d } = parsed.data
  if (await prisma.user.findUnique({ where: { email: d.email } })) return { error: "Cette adresse e-mail est déjà utilisée" }
  await prisma.user.create({ data: { ...d, passwordHash: await bcrypt.hash(password, 12) } })
  revalidatePath("/console/utilisateurs")
  return { ok: `Compte créé pour ${d.name}` }
}

export async function changeOwnPassword(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser()
  const current = String(formData.get("current") || "")
  const next = String(formData.get("next") || "")
  if (next.length < 10) return { error: "Le nouveau mot de passe doit contenir au moins 10 caractères" }
  const row = await prisma.user.findUniqueOrThrow({ where: { id: user.id } })
  if (!(await bcrypt.compare(current, row.passwordHash))) return { error: "Mot de passe actuel incorrect" }
  await prisma.user.update({ where: { id: user.id }, data: { passwordHash: await bcrypt.hash(next, 12) } })
  return { ok: "Mot de passe modifié" }
}

export async function setRole(id: string, role: "ADMIN" | "EDITOR") {
  const me = await requireAdmin()
  if (id === me.id) return { error: "Vous ne pouvez pas modifier votre propre rôle" }
  await prisma.user.update({ where: { id }, data: { role } })
  revalidatePath("/console/utilisateurs")
}

export async function deleteUser(id: string) {
  const me = await requireAdmin()
  if (id === me.id) return { error: "Vous ne pouvez pas supprimer votre propre compte" }
  await prisma.user.delete({ where: { id } }).catch(() => null)
  revalidatePath("/console/utilisateurs")
}
