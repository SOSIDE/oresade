import type { Metadata } from "next"
import Link from "next/link"
import { Download, FileText } from "lucide-react"
import type { Prisma, ReportCategory } from "@prisma/client"
import { PageHero } from "@/components/site/blocks"
import { Badge } from "@/components/ui/badge"
import { prisma } from "@/lib/prisma"
import { REPORT_CATEGORY } from "@/lib/constants"
import { fileExt, fmtDate, fmtNumber, fmtSize } from "@/lib/format"
import { cn } from "@/lib/utils"

export const metadata: Metadata = { title: "Rapports & publications" }

export default async function RapportsPage({ searchParams }: { searchParams: Promise<{ categorie?: string; annee?: string }> }) {
  const sp = await searchParams
  const categorie = sp.categorie && sp.categorie in REPORT_CATEGORY ? (sp.categorie as ReportCategory) : undefined
  const annee = Number(sp.annee) || undefined
  const where: Prisma.ReportWhereInput = { visibility: "PUBLIC", ...(categorie ? { category: categorie } : {}), ...(annee ? { year: annee } : {}) }
  const [reports, years] = await Promise.all([
    prisma.report.findMany({ where, orderBy: [{ year: "desc" }, { createdAt: "desc" }], include: { project: { select: { title: true, slug: true } } } }),
    prisma.report.findMany({ where: { visibility: "PUBLIC", year: { not: null } }, distinct: ["year"], select: { year: true }, orderBy: { year: "desc" } }),
  ])
  const link = (c?: string, y?: number) => `/rapports?${new URLSearchParams({ ...(c ? { categorie: c } : {}), ...(y ? { annee: String(y) } : {}) })}`
  const chip = (active: boolean) => cn("rounded-full border px-3 py-1.5 text-sm", active ? "border-navy bg-navy text-white" : "bg-white hover:bg-muted")

  return (
    <>
      <PageHero kicker="Transparence" title="Rapports & publications" subtitle="Rapports annuels, narratifs et financiers, audits, évaluations et documents institutionnels de l'ORESADE." />
      <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
        <div className="mb-3 flex flex-wrap gap-2">
          <Link href={link(undefined, annee)} className={chip(!categorie)}>Toutes catégories</Link>
          {Object.entries(REPORT_CATEGORY).map(([k, v]) => <Link key={k} href={link(k, annee)} className={chip(categorie === k)}>{v}</Link>)}
        </div>
        {years.length > 0 && (
          <div className="mb-8 flex flex-wrap gap-2">
            <Link href={link(categorie)} className={chip(!annee)}>Toutes années</Link>
            {years.map(({ year }) => <Link key={year} href={link(categorie, year!)} className={chip(annee === year)}>{year}</Link>)}
          </div>
        )}
        {reports.length === 0 ? (
          <p className="rounded-xl border bg-muted/50 py-16 text-center text-muted-foreground">Aucun rapport publié dans cette sélection.</p>
        ) : (
          <ul className="divide-y overflow-hidden rounded-xl border bg-card shadow-sm">
            {reports.map((r) => (
              <li key={r.id} className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center">
                <div className="flex size-12 shrink-0 flex-col items-center justify-center rounded-lg bg-brand-light text-navy">
                  <FileText className="size-5" /><span className="text-[9px] font-bold">{fileExt(r.originalName)}</span>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-navy">{r.title}</span>
                    <Badge variant="secondary">{REPORT_CATEGORY[r.category]}</Badge>
                  </div>
                  {r.description && <p className="mt-1 text-sm text-muted-foreground">{r.description}</p>}
                  <div className="mt-1 text-xs text-slate-500">
                    {r.year ?? fmtDate(r.createdAt, { year: "numeric" })} · {fmtSize(r.size)} · {fmtNumber(r.downloads)} téléchargement(s)
                    {r.project && <> · Projet : <Link href={`/projets/${r.project.slug}`} className="text-brand-dark underline">{r.project.title}</Link></>}
                  </div>
                </div>
                <a href={`/api/rapports/${r.id}`} className="inline-flex items-center justify-center gap-1 rounded-md bg-navy px-4 py-2 text-sm font-medium text-white hover:bg-navy-dark"><Download className="size-4" /> Télécharger</a>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  )
}
