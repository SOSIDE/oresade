"use server"

import bcrypt from "bcryptjs"
import { headers } from "next/headers"
import { redirect } from "next/navigation"
import { prisma } from "@/lib/prisma"
import { createSession, destroySession } from "@/lib/auth"

const MAX_ATTEMPTS = 5
const WINDOW_MIN = 15

export type LoginState = { error?: string }

async function clientIp() {
  const h = await headers()
  return (h.get("x-forwarded-for") || "").split(",")[0].trim() || h.get("x-real-ip") || "local"
}

export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const email = String(formData.get("email") || "").trim().toLowerCase()
  const password = String(formData.get("password") || "")
  const ip = await clientIp()
  const since = new Date(Date.now() - WINDOW_MIN * 60_000)

  const attempts = await prisma.loginAttempt.count({ where: { ip, createdAt: { gte: since } } })
  if (attempts >= MAX_ATTEMPTS) return { error: `Trop de tentatives. Réessayez dans ${WINDOW_MIN} minutes.` }

  const user = await prisma.user.findUnique({ where: { email } })
  const ok = user ? await bcrypt.compare(password, user.passwordHash) : false
  if (!user || !ok) {
    await prisma.loginAttempt.create({ data: { ip } })
    return { error: "Adresse e-mail ou mot de passe incorrect." }
  }

  await prisma.$transaction([
    prisma.loginAttempt.deleteMany({ where: { OR: [{ ip }, { createdAt: { lt: since } }] } }),
    prisma.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } }),
  ])
  await createSession(user)
  redirect("/console")
}

export async function logout() {
  await destroySession()
  redirect("/console/login")
}
