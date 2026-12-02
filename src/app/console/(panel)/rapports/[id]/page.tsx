import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { PageHeader } from "@/components/console/page-header"
import { prisma } from "@/lib/prisma"
import { isBlobMode } from "@/lib/storage"
import { ReportForm } from "../report-form"

export const metadata: Metadata = { title: "Modifier le rapport" }

export default async function EditReportPage({ params }: { params: Promise<{ id: string }> }) {
  const [report, projects] = await Promise.all([
    prisma.report.findUnique({ where: { id: (await params).id } }),
    prisma.project.findMany({ select: { id: true, title: true }, orderBy: { title: "asc" } }),
  ])
  if (!report) notFound()
  return (
    <>
      <PageHeader title="Modifier le rapport" description={report.title} />
      <ReportForm report={report} projects={projects} uploadMode={isBlobMode() ? "blob" : "local"} />
    </>
  )
}
