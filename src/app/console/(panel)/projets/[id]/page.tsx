import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { PageHeader } from "@/components/console/page-header"
import { prisma } from "@/lib/prisma"
import { isBlobMode } from "@/lib/storage"
import { ProjectForm } from "../project-form"

export const metadata: Metadata = { title: "Modifier le projet" }

export default async function EditProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const project = await prisma.project.findUnique({ where: { id: (await params).id } })
  if (!project) notFound()
  return (
    <>
      <PageHeader title="Modifier le projet" description={project.title} />
      <ProjectForm project={project} uploadMode={isBlobMode() ? "blob" : "local"} />
    </>
  )
}
