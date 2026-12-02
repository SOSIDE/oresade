import "server-only"
import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import { prisma } from "@/lib/prisma"
import { SESSION_COOKIE, SESSION_DAYS, signSession, verifySession } from "@/lib/session"

export async function createSession(user: { id: string; role: "ADMIN" | "EDITOR"; name: string }) {
  const token = await signSession({ uid: user.id, role: user.role, name: user.name })
  const jar = await cookies()
  jar.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_DAYS * 24 * 3600,
  })
}

export async function destroySession() {
  const jar = await cookies()
  jar.delete(SESSION_COOKIE)
}

/** Utilisateur connecté (vérifié en base), ou null. */
export async function getCurrentUser() {
  const jar = await cookies()
  const session = await verifySession(jar.get(SESSION_COOKIE)?.value)
  if (!session) return null
  return prisma.user.findUnique({
    where: { id: session.uid },
    select: { id: true, name: true, email: true, role: true },
  })
}

/** À appeler en tête de chaque page et action de la console. */
export async function requireUser() {
  const user = await getCurrentUser()
  if (!user) redirect("/console/login")
  return user
}

export async function requireAdmin() {
  const user = await requireUser()
  if (user.role !== "ADMIN") redirect("/console")
  return user
}
