"use server"

import { z } from "zod"
import { prisma } from "@/lib/prisma"

const schema = z.object({
  name: z.string().trim().min(2, "Nom trop court").max(120),
  email: z.string().trim().email("Adresse e-mail invalide").max(200),
  phone: z.string().trim().max(40).optional(),
  subject: z.string().trim().max(200).optional(),
  body: z.string().trim().min(10, "Message trop court (10 caractères minimum)").max(5000),
})

export type ContactState = { ok?: boolean; error?: string }

export async function sendContact(_prev: ContactState, formData: FormData): Promise<ContactState> {
  // Champ piège invisible : rempli uniquement par les robots
  if (formData.get("website")) return { ok: true }
  const parsed = schema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) return { error: parsed.error.issues[0].message }
  await prisma.message.create({ data: parsed.data })
  return { ok: true }
}
