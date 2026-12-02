import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft, Download, FileText } from "lucide-react"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Markdown } from "@/components/markdown"
import { ProjectsMap } from "@/components/map"
import { DomainBadge } from "@/components/site/blocks"
import { prisma } from "@/lib/prisma"
import { DOMAINS, PROJECT_STATUS, REPORT_CATEGORY } from "@/lib/constants"
import { fileExt, fmtDate, fmtMoney, fmtNumber, fmtSize } from "@/lib/format"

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
  const reach = p.beneficiariesTarget ? Math.min(100, Math.round(((p.beneficiariesReached || 0) / p.beneficiariesTarget) * 100)) : null

  const facts: [string, React.ReactNode][] = [
    ["Domaine", d.label],
    ["Statut", PROJECT_STATUS[p.status]],
    ["Code projet", p.code || "—"],
    ["Localisation", [p.locationName, p.territory].filter(Boolean).join(", ") || "—"],
    ["Période", `${fmtDate(p.startDate, { month: "short", year: "numeric" })} → ${fmtDate(p.endDate, { month: "short", year: "numeric" })}`],
    ["Budget", fmtMoney(p.budget, p.currency)],
    ["Bailleur(s)", p.donor || "—"],
    ["Partenaires", p.partners || "—"],
    ["Bénéficiaires visés", fmtNumber(p.beneficiariesTarget)],
    ["Bénéficiaires atteints", fmtNumber(p.beneficiariesReached)],
    ["Part de femmes", p.womenPct != null ? `${p.womenPct} %` : "—"],
  ]

  return (
    <>
      <section className="relative overflow-hidden text-white" style={{ background: `linear-gradient(120deg, #072a4f 30%, ${d.color})` }}>
        {p.coverUrl && <Image src={p.coverUrl} alt="" fill priority className="object-cover opacity-25" />}
        <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 md:py-20">
          <Link href="/projets" className="mb-6 inline-flex items-center gap-1 text-sm text-sky-100 hover:text-white"><ArrowLeft className="size-4" /> Tous les projets</Link>
          <div className="mb-4 flex flex-wrap gap-2"><DomainBadge domain={p.domain} /><Badge variant="secondary">{PROJECT_STATUS[p.status]}</Badge></div>
          <h1 className="max-w-4xl text-3xl font-bold tracking-tight md:text-5xl">{p.title}</h1>
          {p.summary && <p className="mt-4 max-w-3xl text-lg text-slate-200">{p.summary}</p>}
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[1fr_380px]">
        <div className="min-w-0 space-y-10">
          {reach != null && (
            <div className="rounded-xl border bg-card p-5">
              <div className="mb-2 flex justify-between text-sm"><span className="font-semibold text-navy">Progression vers la cible</span><span className="font-bold" style={{ color: d.color }}>{reach} %</span></div>
              <Progress value={reach} />
              <p className="mt-2 text-xs text-muted-foreground">{fmtNumber(p.beneficiariesReached)} bénéficiaires atteints sur {fmtNumber(p.beneficiariesTarget)} visés</p>
            </div>
          )}
          {p.description ? <Markdown>{p.description}</Markdown> : <p className="text-muted-foreground">Description à venir.</p>}

          <div>
            <h2 className="mb-4 text-2xl font-bold text-navy">Rapports et documents</h2>
            {p.reports.length === 0 ? (
              <p className="text-sm text-muted-foreground">Aucun rapport publié pour ce projet pour le moment.</p>
            ) : (
              <ul className="divide-y rounded-xl border bg-card">
                {p.reports.map((r) => (
                  <li key={r.id} className="flex items-center gap-4 p-4">
                    <div className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-brand-light text-[10px] font-bold text-navy"><FileText className="size-5" /></div>
                    <div className="min-w-0 flex-1">
                      <div className="font-semibold text-navy">{r.title}</div>
                      <div className="text-xs text-muted-foreground">{REPORT_CATEGORY[r.category]} · {r.year ?? fmtDate(r.createdAt, { year: "numeric" })} · {fileExt(r.originalName)} · {fmtSize(r.size)}</div>
                    </div>
                    <a href={`/api/rapports/${r.id}`} className="inline-flex items-center gap-1 rounded-md bg-navy px-3 py-2 text-sm font-medium text-white hover:bg-navy-dark"><Download className="size-4" /> Télécharger</a>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <aside className="space-y-6">
          <div className="overflow-hidden rounded-xl border bg-card">
            <div className="bg-navy px-5 py-3 font-semibold text-white">Fiche du projet</div>
            <dl className="divide-y text-sm">
              {facts.map(([k, v]) => (
                <div key={k} className="grid grid-cols-[130px_1fr] gap-3 px-5 py-2.5">
                  <dt className="text-muted-foreground">{k}</dt>
                  <dd className="font-medium text-navy">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
          {p.lat != null && p.lng != null && (
            <div className="overflow-hidden rounded-xl border bg-white p-1.5">
              <ProjectsMap
                projects={[{ id: p.id, slug: p.slug, title: p.title, domain: p.domain, status: p.status, territory: p.territory, locationName: p.locationName, lat: p.lat, lng: p.lng, summary: null, donor: p.donor, budget: p.budget, currency: p.currency, beneficiariesTarget: p.beneficiariesTarget, beneficiariesReached: p.beneficiariesReached, womenPct: p.womenPct, startDate: null, endDate: null, reportsCount: p.reports.length }]}
                center={[p.lat, p.lng]}
                zoom={10}
                height={280}
                fit={false}
              />
            </div>
          )}
        </aside>
      </section>
    </>
  )
}
