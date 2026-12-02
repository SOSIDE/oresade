import type { Metadata } from "next"
import Link from "next/link"
import { ArticleCard, PageHero } from "@/components/site/blocks"
import { Button } from "@/components/ui/button"
import { prisma } from "@/lib/prisma"
import { ARTICLE_CATEGORIES } from "@/lib/constants"
import { cn } from "@/lib/utils"

export const metadata: Metadata = { title: "Actualités" }
const PER_PAGE = 9

export default async function ActualitesPage({ searchParams }: { searchParams: Promise<{ page?: string; categorie?: string }> }) {
  const sp = await searchParams
  const page = Math.max(1, Number(sp.page) || 1)
  const categorie = ARTICLE_CATEGORIES.includes(sp.categorie || "") ? sp.categorie : undefined
  const where = { status: "PUBLISHED" as const, publishedAt: { lte: new Date() }, ...(categorie ? { category: categorie } : {}) }
  const [articles, total] = await Promise.all([
    prisma.article.findMany({ where, orderBy: { publishedAt: "desc" }, skip: (page - 1) * PER_PAGE, take: PER_PAGE }),
    prisma.article.count({ where }),
  ])
  const pages = Math.max(1, Math.ceil(total / PER_PAGE))
  const href = (p: number, c = categorie) => `/actualites?${new URLSearchParams({ ...(c ? { categorie: c } : {}), ...(p > 1 ? { page: String(p) } : {}) })}`

  return (
    <>
      <PageHero kicker="Actualités" title="Nouvelles du terrain" subtitle="Activités, témoignages, communiqués et événements de l'ORESADE." />
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="mb-8 flex flex-wrap gap-2">
          <Link href="/actualites" className={cn("rounded-full border px-3 py-1.5 text-sm", !categorie ? "border-navy bg-navy text-white" : "hover:bg-muted")}>Toutes</Link>
          {ARTICLE_CATEGORIES.map((c) => (
            <Link key={c} href={href(1, c)} className={cn("rounded-full border px-3 py-1.5 text-sm", categorie === c ? "border-navy bg-navy text-white" : "hover:bg-muted")}>{c}</Link>
          ))}
        </div>
        {articles.length === 0 ? (
          <p className="py-16 text-center text-muted-foreground">Aucun article publié pour le moment.</p>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">{articles.map((a) => <ArticleCard key={a.id} a={a} />)}</div>
        )}
        {pages > 1 && (
          <div className="mt-10 flex items-center justify-center gap-3">
            <Button asChild variant="outline" disabled={page <= 1}><Link href={href(page - 1)} aria-disabled={page <= 1}>← Précédent</Link></Button>
            <span className="text-sm text-muted-foreground">Page {page} / {pages}</span>
            <Button asChild variant="outline" disabled={page >= pages}><Link href={href(page + 1)} aria-disabled={page >= pages}>Suivant →</Link></Button>
          </div>
        )}
      </section>
    </>
  )
}
