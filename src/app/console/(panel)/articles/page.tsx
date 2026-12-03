import type { Metadata } from "next"
import Link from "next/link"
import { ExternalLink, Pencil, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { PageHeader } from "@/components/console/page-header"
import { DeleteButton } from "@/components/console/delete-button"
import { prisma } from "@/lib/prisma"
import { fmtDate } from "@/lib/format"
import { deleteArticle } from "./actions"

export const metadata: Metadata = { title: "Articles" }

export default async function ArticlesPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams
  const articles = await prisma.article.findMany({
    where: q ? { title: { contains: q, mode: "insensitive" } } : undefined,
    orderBy: [{ updatedAt: "desc" }],
    include: { author: { select: { name: true } } },
  })
  return (
    <>
      <PageHeader title="Articles" description="Actualités, témoignages, communiqués et événements.">
        <Button asChild className="rounded-full bg-brand-dark hover:bg-[#005a8b]"><Link href="/console/articles/nouveau"><Plus /> Nouvel article</Link></Button>
      </PageHeader>
      <form className="mb-4 max-w-sm"><Input name="q" defaultValue={q} placeholder="Rechercher un article…" /></form>
      <div className="overflow-hidden rounded-2xl bg-white">
        <Table>
          <TableHeader>
            <TableRow><TableHead>Titre</TableHead><TableHead>Catégorie</TableHead><TableHead>Statut</TableHead><TableHead>Publication</TableHead><TableHead className="w-32 text-right">Actions</TableHead></TableRow>
          </TableHeader>
          <TableBody>
            {articles.length === 0 && <TableRow><TableCell colSpan={5} className="py-10 text-center text-muted-foreground">Aucun article.</TableCell></TableRow>}
            {articles.map((a) => {
              const scheduled = a.status === "PUBLISHED" && a.publishedAt && a.publishedAt > new Date()
              return (
                <TableRow key={a.id}>
                  <TableCell className="max-w-sm">
                    <Link href={`/console/articles/${a.id}`} className="font-medium text-ink hover:underline">{a.title}</Link>
                    <div className="text-xs text-muted-foreground">{a.author?.name ?? "—"}{a.isDemo && " · démo"}</div>
                  </TableCell>
                  <TableCell>{a.category}</TableCell>
                  <TableCell>
                    {a.status === "DRAFT" ? <Badge variant="outline">Brouillon</Badge> : scheduled ? <Badge className="bg-amber-500">Programmé</Badge> : <Badge className="bg-green-600">Publié</Badge>}
                  </TableCell>
                  <TableCell className="text-sm">{fmtDate(a.publishedAt)}</TableCell>
                  <TableCell className="text-right">
                    {a.status === "PUBLISHED" && !scheduled && <Button asChild variant="ghost" size="icon" aria-label="Voir"><Link href={`/actualites/${a.slug}`} target="_blank"><ExternalLink /></Link></Button>}
                    <Button asChild variant="ghost" size="icon" aria-label="Modifier"><Link href={`/console/articles/${a.id}`}><Pencil /></Link></Button>
                    <DeleteButton action={deleteArticle.bind(null, a.id)} description={`L'article « ${a.title} » sera définitivement supprimé.`} />
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </div>
    </>
  )
}
