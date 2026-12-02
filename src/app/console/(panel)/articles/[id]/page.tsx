import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { PageHeader } from "@/components/console/page-header"
import { prisma } from "@/lib/prisma"
import { isBlobMode } from "@/lib/storage"
import { ArticleForm } from "../article-form"

export const metadata: Metadata = { title: "Modifier l'article" }

export default async function EditArticlePage({ params }: { params: Promise<{ id: string }> }) {
  const article = await prisma.article.findUnique({ where: { id: (await params).id } })
  if (!article) notFound()
  return (
    <>
      <PageHeader title="Modifier l'article" description={article.title} />
      <ArticleForm article={article} uploadMode={isBlobMode() ? "blob" : "local"} />
    </>
  )
}
