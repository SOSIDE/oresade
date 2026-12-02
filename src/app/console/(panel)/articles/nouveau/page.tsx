import type { Metadata } from "next"
import { PageHeader } from "@/components/console/page-header"
import { isBlobMode } from "@/lib/storage"
import { ArticleForm } from "../article-form"

export const metadata: Metadata = { title: "Nouvel article" }

export default function NewArticlePage() {
  return (
    <>
      <PageHeader title="Nouvel article" />
      <ArticleForm uploadMode={isBlobMode() ? "blob" : "local"} />
    </>
  )
}
