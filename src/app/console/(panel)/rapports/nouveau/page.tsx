import type { Metadata } from "next"
import { PageHeader } from "@/components/console/page-header"
import { prisma } from "@/lib/prisma"
import { isBlobMode } from "@/lib/storage"
import { ReportForm } from "../report-form"

export const metadata: Metadata = { title: "Envoyer un rapport" }

export default async function NewReportPage({ searchParams }: { searchParams: Promise<{ projet?: string }> }) {
  const { projet } = await searchParams
  const projects = await prisma.project.findMany({ select: { id: true, title: true }, orderBy: { title: "asc" } })
  return (
    <>
      <PageHeader title="Envoyer un rapport" description="Le fichier est envoyé dès sa sélection, puis le rapport est publié à l'enregistrement." />
      <ReportForm projects={projects} defaultProjectId={projet} uploadMode={isBlobMode() ? "blob" : "local"} />
    </>
  )
}
