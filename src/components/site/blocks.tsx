import Image from "next/image"
import Link from "next/link"
import type { Article, Project } from "@prisma/client"
import { StaticMap } from "@/components/map/static-map"
import { DOMAINS, PROJECT_STATUS } from "@/lib/constants"
import { fmtDate, fmtNumber } from "@/lib/format"
import { cn } from "@/lib/utils"

/** En-tête de page : clair, aéré, aligné à gauche. */
export function PageHero({ title, subtitle, kicker, children }: { title: string; subtitle?: string; kicker?: string; children?: React.ReactNode }) {
  return (
    <section className="mx-auto max-w-[1080px] px-5 pt-16 pb-10 md:pt-24 md:pb-14">
      {kicker && <p className="t-eyebrow mb-3 text-brand-dark">{kicker}</p>}
      <h1 className="t-hero max-w-[16ch] text-ink">{title}</h1>
      {subtitle && <p className="t-lead mt-5 max-w-[42rem]">{subtitle}</p>}
      {children && <div className="mt-8">{children}</div>}
    </section>
  )
}

export function SectionTitle({ kicker, title, children, center }: { kicker?: string; title: string; children?: React.ReactNode; center?: boolean }) {
  return (
    <div className={cn("mb-10 max-w-[44rem] md:mb-14", center && "mx-auto text-center")}>
      {kicker && <p className="t-eyebrow mb-2 text-brand-dark">{kicker}</p>}
      <h2 className="t-headline text-ink">{title}</h2>
      {children && <p className="t-lead mt-4">{children}</p>}
    </div>
  )
}

/** Domaine : simple pastille de couleur + libellé (pas de badge plein). */
export function DomainTag({ domain, className }: { domain: Project["domain"]; className?: string }) {
  const d = DOMAINS[domain]
  return (
    <span className={cn("inline-flex items-center gap-1.5 text-[13px] font-medium text-ink-2", className)}>
      <span className="size-2 rounded-full" style={{ background: d.color }} aria-hidden />
      {d.short}
    </span>
  )
}
/** @deprecated conservé pour compatibilité */
export const DomainBadge = DomainTag

export function StatusText({ status }: { status: Project["status"] }) {
  return <span className="text-[13px] text-ink-3">{PROJECT_STATUS[status]}</span>
}

/** Fine jauge de progression, à la couleur du domaine. */
export function Reach({ reached, target, color }: { reached: number | null; target: number | null; color: string }) {
  if (!target) return null
  const pct = Math.min(100, Math.round(((reached || 0) / target) * 100))
  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between gap-3 text-[13px]">
        <span className="text-ink"><span className="font-semibold">{fmtNumber(reached ?? 0)}</span> <span className="text-ink-2">sur {fmtNumber(target)} personnes</span></span>
        <span className="text-ink-3">{pct} %</span>
      </div>
      <div className="h-1 overflow-hidden rounded-full bg-black/[0.07]" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
        <div className="h-full rounded-full" style={{ width: `${pct}%`, background: color }} />
      </div>
    </div>
  )
}

export function ProjectCard({ p, tone = "canvas" }: { p: Project; tone?: "canvas" | "white" }) {
  const d = DOMAINS[p.domain]
  const place = [p.locationName, p.territory].filter(Boolean).join(" · ")
  return (
    <Link
      href={`/projets/${p.slug}`}
      className={cn(
        "group flex flex-col overflow-hidden rounded-[28px] outline-none focus-visible:ring-2 focus-visible:ring-brand",
        tone === "canvas" ? "bg-canvas" : "bg-white",
      )}
    >
      <div className="relative aspect-[16/10] overflow-hidden">
        {p.coverUrl ? (
          <Image src={p.coverUrl} alt="" fill sizes="(min-width: 1024px) 360px, 100vw" className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]" />
        ) : p.lat != null && p.lng != null ? (
          <StaticMap lat={p.lat} lng={p.lng} zoom={9} color={d.color} label={p.territory} className="size-full transition-transform duration-700 ease-out group-hover:scale-[1.03]" />
        ) : (
          <div className="flex size-full items-end p-6" style={{ background: `${d.color}14` }}>
            <span className="text-[15px] font-medium" style={{ color: d.color }}>{d.label}</span>
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-3 p-6 pt-5">
        <div className="flex items-center justify-between gap-3">
          <DomainTag domain={p.domain} />
          <StatusText status={p.status} />
        </div>
        <h3 className="t-title text-ink">{p.title}</h3>
        {p.summary && <p className="line-clamp-2 text-[15px] leading-[1.45] text-ink-2">{p.summary}</p>}
        <div className="mt-auto space-y-4 pt-3">
          <Reach reached={p.beneficiariesReached} target={p.beneficiariesTarget} color={d.color} />
          <div className="flex items-center justify-between text-[13px]">
            <span className="truncate text-ink-3">{place}</span>
            <span className="link-more shrink-0 group-hover:underline">En savoir plus ›</span>
          </div>
        </div>
      </div>
    </Link>
  )
}

export function ArticleCard({ a, tone = "canvas", featured }: { a: Article; tone?: "canvas" | "white"; featured?: boolean }) {
  return (
    <Link
      href={`/actualites/${a.slug}`}
      className={cn(
        "group flex flex-col overflow-hidden rounded-[28px] outline-none focus-visible:ring-2 focus-visible:ring-brand",
        tone === "canvas" ? "bg-canvas" : "bg-white",
      )}
    >
      {a.coverUrl && (
        <div className="relative aspect-[16/10] overflow-hidden">
          <Image src={a.coverUrl} alt="" fill sizes="(min-width: 1024px) 360px, 100vw" className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]" />
        </div>
      )}
      <div className={cn("flex flex-1 flex-col p-6 md:p-7", !a.coverUrl && "min-h-[260px]")}>
        <p className="text-[13px] text-ink-2">
          <span className="font-semibold text-ink">{a.category}</span>
          <span className="mx-1.5 text-ink-3">·</span>
          <time dateTime={a.publishedAt?.toISOString()}>{fmtDate(a.publishedAt)}</time>
        </p>
        <h3 className={cn("mt-3 text-ink", !a.coverUrl || featured ? "text-[26px] leading-[1.15] font-semibold tracking-[-0.022em]" : "t-title")}>{a.title}</h3>
        {a.excerpt && <p className="mt-3 line-clamp-3 text-[15px] leading-[1.5] text-ink-2">{a.excerpt}</p>}
        <span className="link-more mt-auto pt-6 text-[15px] group-hover:underline">Lire l'article ›</span>
      </div>
    </Link>
  )
}
