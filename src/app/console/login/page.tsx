import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { prisma } from "@/lib/prisma"
import { getCurrentUser } from "@/lib/auth"
import { LoginForm } from "./login-form"
import { AuthShell } from "@/components/console/auth-shell"

export const metadata: Metadata = { title: "Connexion à la console", robots: { index: false } }
export const dynamic = "force-dynamic"

export default async function LoginPage() {
  if (await getCurrentUser()) redirect("/console")
  if ((await prisma.user.count()) === 0) redirect("/console/setup")
  return <AuthShell title="Console d'administration" subtitle="Connectez-vous pour gérer le site."><LoginForm /></AuthShell>
}
