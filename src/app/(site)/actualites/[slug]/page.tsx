import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"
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
      <header className="mx-auto max-w-[760px] px-5 pt-10 md:pt-14">
        <Link href="/actualites" className="link-more text-[14px]">‹ Actualités</Link>
        <p className="mt-10 text-[14px] text-ink-2">
          <span className="font-semibold text-ink">{a.category}</span>
          <span className="mx-1.5 text-ink-3">·</span>
          <time dateTime={a.publishedAt?.toISOString()}>{fmtDate(a.publishedAt)}</time>
        </p>
        <h1 className="mt-3 text-[clamp(2.25rem,5vw,3.5rem)] leading-[1.07] font-semibold tracking-[-0.032em] text-ink">{a.title}</h1>
        {a.excerpt && <p className="t-lead mt-5">{a.excerpt}</p>}
        {a.author && <p className="mt-6 text-[14px] text-ink-2">Par {a.author.name}</p>}
      </header>
      {a.coverUrl && (
        <div className="mx-auto mt-10 max-w-[1080px] px-3 md:px-5">
          <div className="relative aspect-[16/9] overflow-hidden rounded-[28px] bg-canvas">
            <Image src={a.coverUrl} alt="" fill priority sizes="1080px" className="object-cover" />
          </div>
        </div>
      )}
      <div className="mx-auto max-w-[680px] px-5 pt-10 pb-20">
        <Markdown>{a.body}</Markdown>
      </div>
      {others.length > 0 && (
        <section className="bg-canvas py-20">
          <div className="mx-auto max-w-[1080px] px-5">
            <h2 className="t-headline mb-10 text-ink">À lire aussi.</h2>
            <div className="grid gap-5 md:grid-cols-3">{others.map((o) => <ArticleCard key={o.id} a={o} tone="white" />)}</div>
          </div>
        </section>
      )}
    </article>
  )
}
