import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft, CalendarDays } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Markdown } from "@/components/markdown"
import { ArticleCard } from "@/components/site/blocks"
import { prisma } from "@/lib/prisma"
import { fmtDate } from "@/lib/format"

type Props = { params: Promise<{ slug: string }> }

const getArticle = (slug: string) =>
  prisma.article.findFirst({ where: { slug, status: "PUBLISHED", publishedAt: { lte: new Date() } }, include: { author: { select: { name: true } } } })

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const a = await getArticle((await params).slug)
  return a ? { title: a.title, description: a.excerpt ?? undefined, openGraph: a.coverUrl ? { images: [a.coverUrl] } : undefined } : {}
}

export default async function ArticlePage({ params }: Props) {
  const a = await getArticle((await params).slug)
  if (!a) notFound()
  const others = await prisma.article.findMany({
    where: { status: "PUBLISHED", publishedAt: { lte: new Date() }, id: { not: a.id } },
    orderBy: { publishedAt: "desc" },
    take: 3,
  })
  return (
    <article>
      <header className="bg-navy text-white">
        <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 md:py-16">
          <Link href="/actualites" className="mb-6 inline-flex items-center gap-1 text-sm text-sky-100 hover:text-white"><ArrowLeft className="size-4" /> Actualités</Link>
          <div className="mb-4 flex items-center gap-3 text-sm text-slate-300">
            <Badge className="bg-brand">{a.category}</Badge>
            <span className="flex items-center gap-1"><CalendarDays className="size-4" />{fmtDate(a.publishedAt)}</span>
            {a.author && <span>· {a.author.name}</span>}
          </div>
          <h1 className="text-3xl font-bold tracking-tight md:text-4xl">{a.title}</h1>
          {a.excerpt && <p className="mt-4 text-lg text-slate-300">{a.excerpt}</p>}
        </div>
      </header>
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        {a.coverUrl && (
          <div className="relative mb-8 aspect-[16/9] overflow-hidden rounded-xl">
            <Image src={a.coverUrl} alt="" fill priority sizes="768px" className="object-cover" />
          </div>
        )}
        <Markdown>{a.body}</Markdown>
      </div>
      {others.length > 0 && (
        <section className="bg-muted/60 py-14">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <h2 className="mb-6 text-2xl font-bold text-navy">À lire aussi</h2>
            <div className="grid gap-6 md:grid-cols-3">{others.map((o) => <ArticleCard key={o.id} a={o} />)}</div>
          </div>
        </section>
      )}
    </article>
  )
}
