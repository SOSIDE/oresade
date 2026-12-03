import Link from "next/link"
import { ArrowDownToLine } from "lucide-react"
import type { Report } from "@prisma/client"
import { REPORT_CATEGORY } from "@/lib/constants"
import { fileExt, fmtDate, fmtNumber, fmtSize } from "@/lib/format"

type Row = Report & { project?: { title: string; slug: string } | null }

/** Liste de documents à télécharger, façon page de téléchargements Apple. */
export function DownloadList({ reports, showProject = false }: { reports: Row[]; showProject?: boolean }) {
  return (
    <ul className="overflow-hidden rounded-[28px] bg-canvas">
      {reports.map((r, i) => (
        <li key={r.id} className={i > 0 ? "border-t border-hairline/70" : ""}>
          <div className="flex flex-col gap-4 px-6 py-5 sm:flex-row sm:items-center md:px-8">
            <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-white text-[11px] font-semibold tracking-wide text-ink-2">
              {fileExt(r.originalName) || "DOC"}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[17px] leading-snug font-semibold tracking-[-0.016em] text-ink">{r.title}</p>
              {r.description && <p className="mt-1 text-[14px] text-ink-2">{r.description}</p>}
              <p className="mt-1 text-[13px] text-ink-3">
                {REPORT_CATEGORY[r.category]} · {r.year ?? fmtDate(r.createdAt, { year: "numeric" })} · {fmtSize(r.size)}
                {r.downloads > 0 && <> · {fmtNumber(r.downloads)} téléchargement{r.downloads > 1 ? "s" : ""}</>}
                {showProject && r.project && (
                  <> · <Link href={`/projets/${r.project.slug}`} className="link-more">{r.project.title}</Link></>
                )}
              </p>
            </div>
            <a href={`/api/rapports/${r.id}`} className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-full bg-white px-4 py-2 text-[14px] font-medium text-brand-dark transition-colors hover:bg-[#e8e8ed] sm:self-auto">
              <ArrowDownToLine className="size-4" strokeWidth={2} /> Télécharger
            </a>
          </div>
        </li>
      ))}
    </ul>
  )
}
