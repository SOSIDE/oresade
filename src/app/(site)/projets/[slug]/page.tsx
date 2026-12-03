import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"
import { Markdown } from "@/components/markdown"
import { StaticMap } from "@/components/map/static-map"
import { DownloadList } from "@/components/site/downloads"
import { DomainTag, Reach, StatusText } from "@/components/site/blocks"
import { prisma } from "@/lib/prisma"
import { DOMAINS } from "@/lib/constants"
import { fmtDate, fmtMoney, fmtNumber } from "@/lib/format"

type Props = { params: Promise<{ slug: string }> }

async function getProject(slug: string) {
  return prisma.project.findFirst({
    where: { slug, published: true },
    include: { reports: { where: { visibility: "PUBLIC" }, orderBy: { createdAt: "desc" } } },
  })
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getProject((await params).slug)
  return p ? { title: p.title, description: p.summary ?? undefined } : {}
}

export default async function ProjectPage({ params }: Props) {
  const p = await getProject((await params).slug)
  if (!p) notFound()
  const d = DOMAINS[p.domain]
  const place = [p.locationName, p.territory].filter(Boolean).join(", ")
  const period = p.startDate || p.endDate ? `${fmtDate(p.startDate, { month: "short", year: "numeric" })} – ${fmtDate(p.endDate, { month: "short", year: "numeric" })}` : "—"

  const keyFigures = [
    { value: fmtNumber(p.beneficiariesTarget), label: "personnes visées" },
    { value: fmtMoney(p.budget, p.currency), label: "de budget" },
    { value: p.womenPct != null ? `${p.womenPct} %` : "—", label: "de femmes parmi les bénéficiaires" },
  ]
  const spec: [string, React.ReactNode][] = [
    ["Domaine", d.label],
    ["Lieu", place || "—"],
    ["Période", period],
    ["Bailleur", p.donor || "—"],
    ["Partenaires", p.partners || "—"],
    ["Code", p.code || "—"],
  ]

  return (
    <article>
      <header className="mx-auto max-w-[1080px] px-5 pt-10 md:pt-14">
        <Link href="/projets" className="link-more text-[14px]">‹ Tous les projets</Link>
        <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-1">
          <DomainTag domain={p.domain} />
          <StatusText status={p.status} />
        </div>
        <h1 className="t-hero mt-3 max-w-[20ch] text-ink">{p.title}</h1>
        {p.summary && <p className="t-lead mt-5 max-w-[42rem]">{p.summary}</p>}
      </header>

      <div className="mx-auto mt-10 max-w-[1240px] px-3 md:mt-14 md:px-5">
        {p.coverUrl ? (
          <div className="relative aspect-[21/9] overflow-hidden rounded-[32px] bg-canvas">
            <Image src={p.coverUrl} alt="" fill priority sizes="1240px" className="object-cover" />
          </div>
        ) : p.lat != null && p.lng != null ? (
          <StaticMap lat={p.lat} lng={p.lng} zoom={10} size="lg" color={d.color} label={place} className="aspect-[16/9] rounded-[32px] md:aspect-[21/9]" />
        ) : null}
      </div>

      <section className="mx-auto max-w-[1080px] px-5 py-14 md:py-20">
        <dl className="grid gap-y-8 md:grid-cols-3">
          {keyFigures.map(({ value, label }, i) => (
            <div key={label} className={i > 0 ? "md:border-l md:border-hairline md:pl-8" : "md:pr-8"}>
              <dd className="text-[40px] leading-none font-semibold tracking-[-0.03em] text-ink">{value}</dd>
              <dt className="mt-2 text-[15px] text-ink-2">{label}</dt>
            </div>
          ))}
        </dl>
        <div className="mt-10 max-w-[680px]">
          <Reach reached={p.beneficiariesReached} target={p.beneficiariesTarget} color={d.color} />
        </div>
      </section>

      <section className="mx-auto grid max-w-[1080px] gap-14 border-t border-hairline px-5 pt-14 pb-20 lg:grid-cols-[1fr_320px]">
        <div className="min-w-0">
          <h2 className="t-title mb-2 text-ink">Le projet</h2>
          {p.description ? <Markdown>{p.description}</Markdown> : <p className="text-[17px] text-ink-2">La description détaillée sera publiée prochainement.</p>}
        </div>
        <aside>
          <h2 className="t-title mb-4 text-ink">Fiche</h2>
          <dl className="text-[15px]">
            {spec.map(([k, v]) => (
              <div key={k} className="border-t border-hairline py-3">
                <dt className="text-[13px] text-ink-3">{k}</dt>
                <dd className="mt-0.5 text-ink">{v}</dd>
              </div>
            ))}
          </dl>
        </aside>
      </section>

      <section className="mx-auto max-w-[1080px] px-5 pb-24">
        <h2 className="t-headline mb-8 text-ink">Rapports et documents</h2>
        {p.reports.length === 0 ? (
          <p className="rounded-[28px] bg-canvas px-8 py-10 text-[17px] text-ink-2">Les rapports de ce projet seront publiés ici dès leur validation.</p>
        ) : (
          <DownloadList reports={p.reports} />
        )}
      </section>
    </article>
  )
}
