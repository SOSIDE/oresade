import type { Metadata } from "next"
import Link from "next/link"
import type { Prisma, ReportCategory } from "@prisma/client"
import { PageHero } from "@/components/site/blocks"
import { DownloadList } from "@/components/site/downloads"
import { prisma } from "@/lib/prisma"
import { REPORT_CATEGORY } from "@/lib/constants"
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
  const chip = (active: boolean) => cn("rounded-full px-4 py-2 text-[14px] transition-colors", active ? "bg-ink text-white" : "bg-canvas text-ink hover:bg-[#e8e8ed]")

  return (
    <>
      <PageHero
        kicker="Transparence"
        title="Tout ce que nous faisons, par écrit."
        subtitle="Rapports d'activités, comptes, audits et évaluations : nous publions nos documents pour que chacun puisse vérifier l'usage des fonds et les résultats obtenus."
      />
      <section className="mx-auto max-w-[1080px] px-5 pb-24">
        <nav className="mb-3 flex flex-wrap gap-2" aria-label="Catégories">
          <Link href={link(undefined, annee)} className={chip(!categorie)}>Tous</Link>
          {Object.entries(REPORT_CATEGORY).map(([k, v]) => <Link key={k} href={link(k, annee)} className={chip(categorie === k)}>{v}</Link>)}
        </nav>
        {years.length > 0 && (
          <nav className="mb-8 flex flex-wrap gap-2" aria-label="Années">
            <Link href={link(categorie)} className={chip(!annee)}>Toutes les années</Link>
            {years.map(({ year }) => <Link key={year} href={link(categorie, year!)} className={chip(annee === year)}>{year}</Link>)}
          </nav>
        )}
        {reports.length === 0 ? (
          <div className="rounded-[28px] bg-canvas px-8 py-16 text-center">
            <p className="t-title text-ink">Aucun document pour l'instant.</p>
            <p className="mt-2 text-[17px] text-ink-2">Les premiers rapports seront publiés ici dès leur validation par le Conseil d'Administration.</p>
          </div>
        ) : (
          <DownloadList reports={reports} showProject />
        )}
      </section>
    </>
  )
}
