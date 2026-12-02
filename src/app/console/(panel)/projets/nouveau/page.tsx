import type { Metadata } from "next"
import { PageHeader } from "@/components/console/page-header"
import { isBlobMode } from "@/lib/storage"
import { ProjectForm } from "../project-form"

export const metadata: Metadata = { title: "Nouveau projet" }

export default function NewProjectPage() {
  return (
    <>
      <PageHeader title="Nouveau projet" />
      <ProjectForm uploadMode={isBlobMode() ? "blob" : "local"} />
    </>
  )
}
