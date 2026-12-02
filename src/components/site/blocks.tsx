import Image from "next/image"
import Link from "next/link"
import { CalendarDays, MapPin, Users } from "lucide-react"
import type { Article, Project } from "@prisma/client"
import { Badge } from "@/components/ui/badge"
import { DOMAINS, PROJECT_STATUS } from "@/lib/constants"
import { fmtDate, fmtNumber } from "@/lib/format"

export function PageHero({ title, subtitle, kicker }: { title: string; subtitle?: string; kicker?: string }) {
  return (
    <section className="relative overflow-hidden bg-navy text-white">
      <div className="absolute -top-24 -right-24 size-96 rounded-full bg-brand/30 blur-3xl" />
      <Image src="/img/emblem_blanc.png" alt="" width={260} height={247} className="absolute -right-10 -bottom-16 w-72 opacity-[0.07]" aria-hidden />
      <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 md:py-20">
        {kicker && <p className="mb-3 text-sm font-semibold tracking-widest text-brand uppercase">{kicker}</p>}
        <h1 className="max-w-3xl text-3xl font-bold tracking-tight md:text-5xl">{title}</h1>
        {subtitle && <p className="mt-4 max-w-2xl text-lg text-slate-300">{subtitle}</p>}
      </div>
    </section>
  )
}

export function SectionTitle({ kicker, title, children }: { kicker?: string; title: string; children?: React.ReactNode }) {
  return (
    <div className="mb-10 max-w-3xl">
      {kicker && <p className="mb-2 text-sm font-semibold tracking-widest text-brand uppercase">{kicker}</p>}
      <h2 className="text-3xl font-bold tracking-tight text-navy md:text-4xl">{title}</h2>
      {children && <p className="mt-3 text-lg text-muted-foreground">{children}</p>}
    </div>
  )
}

export function DomainBadge({ domain }: { domain: Project["domain"] }) {
  const d = DOMAINS[domain]
  return (
    <Badge className="border-0 text-white" style={{ background: d.color }}>
      {d.short}
    </Badge>
  )
}

export function ProjectCard({ p }: { p: Project }) {
  const d = DOMAINS[p.domain]
  return (
    <Link href={`/projets/${p.slug}`} className="group flex flex-col overflow-hidden rounded-xl border bg-card shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="relative aspect-[16/9] overflow-hidden" style={{ background: `linear-gradient(135deg, ${d.color}, #0b3c6e)` }}>
        {p.coverUrl ? (
          <Image src={p.coverUrl} alt="" fill sizes="(min-width: 1024px) 33vw, 100vw" className="object-cover transition group-hover:scale-105" />
        ) : (
          <Image src="/img/emblem_blanc.png" alt="" width={120} height={114} className="absolute top-1/2 left-1/2 w-24 -translate-1/2 opacity-30" />
        )}
        <div className="absolute top-3 left-3 flex gap-2">
          <DomainBadge domain={p.domain} />
          <Badge variant="secondary">{PROJECT_STATUS[p.status]}</Badge>
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-2 p-5">
        <h3 className="text-lg leading-snug font-semibold text-navy group-hover:text-brand-dark">{p.title}</h3>
        {p.summary && <p className="line-clamp-3 text-sm text-muted-foreground">{p.summary}</p>}
        <div className="mt-auto flex flex-wrap gap-x-4 gap-y-1 pt-2 text-xs text-slate-500">
          {(p.locationName || p.territory) && <span className="flex items-center gap-1"><MapPin className="size-3.5" />{p.locationName || p.territory}</span>}
          {p.beneficiariesTarget != null && <span className="flex items-center gap-1"><Users className="size-3.5" />{fmtNumber(p.beneficiariesTarget)} bénéficiaires</span>}
        </div>
      </div>
    </Link>
  )
}

export function ArticleCard({ a }: { a: Article }) {
  return (
    <Link href={`/actualites/${a.slug}`} className="group flex flex-col overflow-hidden rounded-xl border bg-card shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="relative aspect-[16/9] overflow-hidden bg-gradient-to-br from-brand to-navy">
        {a.coverUrl ? (
          <Image src={a.coverUrl} alt="" fill sizes="(min-width: 1024px) 33vw, 100vw" className="object-cover transition group-hover:scale-105" />
        ) : (
          <Image src="/img/emblem_blanc.png" alt="" width={120} height={114} className="absolute top-1/2 left-1/2 w-24 -translate-1/2 opacity-30" />
        )}
        <Badge className="absolute top-3 left-3 bg-white text-navy">{a.category}</Badge>
      </div>
      <div className="flex flex-1 flex-col gap-2 p-5">
        <span className="flex items-center gap-1 text-xs text-slate-500"><CalendarDays className="size-3.5" />{fmtDate(a.publishedAt)}</span>
        <h3 className="text-lg leading-snug font-semibold text-navy group-hover:text-brand-dark">{a.title}</h3>
        {a.excerpt && <p className="line-clamp-3 text-sm text-muted-foreground">{a.excerpt}</p>}
      </div>
    </Link>
  )
}
