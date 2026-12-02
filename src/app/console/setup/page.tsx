import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { prisma } from "@/lib/prisma"
import { AuthShell } from "@/components/console/auth-shell"
import { SetupForm } from "./setup-form"

export const metadata: Metadata = { title: "Installation", robots: { index: false } }
export const dynamic = "force-dynamic"

// Accessible uniquement tant qu'aucun compte n'existe.
export default async function SetupPage() {
  if ((await prisma.user.count()) > 0) redirect("/console/login")
  return (
    <AuthShell title="Installation de la console" subtitle="Créez le premier compte administrateur.">
      <SetupForm />
    </AuthShell>
  )
}
