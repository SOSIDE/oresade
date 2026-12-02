"use server"

import bcrypt from "bcryptjs"
import { redirect } from "next/navigation"
import { z } from "zod"
import { prisma } from "@/lib/prisma"
import { createSession } from "@/lib/auth"

export type SetupState = { error?: string }

const schema = z.object({
  name: z.string().trim().min(2, "Nom trop court"),
  email: z.string().trim().toLowerCase().email("E-mail invalide"),
  password: z.string().min(10, "Le mot de passe doit contenir au moins 10 caractères"),
})

export async function setupAdmin(_prev: SetupState, formData: FormData): Promise<SetupState> {
  if ((await prisma.user.count()) > 0) return { error: "La console est déjà installée." }
  const parsed = schema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) return { error: parsed.error.issues[0].message }
  const user = await prisma.user.create({
    data: { name: parsed.data.name, email: parsed.data.email, role: "ADMIN", passwordHash: await bcrypt.hash(parsed.data.password, 12) },
  })
  await createSession(user)
  redirect("/console")
}
