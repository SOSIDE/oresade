import type { Metadata } from "next"
import Link from "next/link"
import { ArticleCard, PageHero } from "@/components/site/blocks"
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
  const chip = (active: boolean) => cn("rounded-full px-4 py-2 text-[14px] transition-colors", active ? "bg-ink text-white" : "bg-canvas text-ink hover:bg-[#e8e8ed]")
  const [first, ...rest] = articles

  return (
    <>
      <PageHero kicker="Actualités" title="Nouvelles de nos équipes." subtitle="Ce qui se passe dans les écoles, les centres de santé, les champs et les groupes d'épargne que nous accompagnons." />
      <section className="mx-auto max-w-[1080px] px-5 pb-24">
        <nav className="mb-8 flex flex-wrap gap-2" aria-label="Catégories">
          <Link href="/actualites" className={chip(!categorie)}>Toutes</Link>
          {ARTICLE_CATEGORIES.map((c) => <Link key={c} href={href(1, c)} className={chip(categorie === c)}>{c}</Link>)}
        </nav>
        {articles.length === 0 ? (
          <p className="rounded-[28px] bg-canvas px-8 py-16 text-center text-[17px] text-ink-2">Aucun article publié dans cette rubrique pour le moment.</p>
        ) : (
          <div className="grid gap-5 md:grid-cols-3">
            {/* Le plus récent en grand, les suivants en grille */}
            {first && <div className="md:col-span-3"><ArticleCard a={first} featured /></div>}
            {rest.map((a) => <ArticleCard key={a.id} a={a} />)}
          </div>
        )}
        {pages > 1 && (
          <div className="mt-12 flex items-center justify-center gap-6 text-[15px]">
            {page > 1 ? <Link href={href(page - 1)} className="link-more">‹ Plus récents</Link> : <span className="text-ink-3">‹ Plus récents</span>}
            <span className="text-ink-2">Page {page} sur {pages}</span>
            {page < pages ? <Link href={href(page + 1)} className="link-more">Plus anciens ›</Link> : <span className="text-ink-3">Plus anciens ›</span>}
          </div>
        )}
      </section>
    </>
  )
}
