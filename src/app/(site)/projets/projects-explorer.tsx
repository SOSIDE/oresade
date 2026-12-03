"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { Search } from "lucide-react"
import type { Domain, ProjectStatus } from "@prisma/client"
import { ProjectsMap } from "@/components/map"
import type { MapProject } from "@/components/map/types"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { DOMAINS, DOMAIN_KEYS, PROJECT_STATUS } from "@/lib/constants"
import { fmtMoney, fmtNumber } from "@/lib/format"
import { cn } from "@/lib/utils"

export function ProjectsExplorer({
  projects,
  center,
  zoom,
  initialDomain,
}: {
  projects: MapProject[]
  center: [number, number]
  zoom: number
  initialDomain?: Domain
}) {
  const [domains, setDomains] = useState<Domain[]>(initialDomain ? [initialDomain] : [])
  const [status, setStatus] = useState<ProjectStatus | "ALL">("ALL")
  const [territory, setTerritory] = useState("ALL")
  const [q, setQ] = useState("")
  const [selected, setSelected] = useState<MapProject | null>(null)

  const territories = useMemo(() => [...new Set(projects.map((p) => p.territory).filter(Boolean) as string[])].sort(), [projects])

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase()
    return projects.filter(
      (p) =>
        (domains.length === 0 || domains.includes(p.domain)) &&
        (status === "ALL" || p.status === status) &&
        (territory === "ALL" || p.territory === territory) &&
        (!term || [p.title, p.summary, p.locationName, p.territory, p.donor].some((v) => v?.toLowerCase().includes(term))),
    )
  }, [projects, domains, status, territory, q])

  const totals = useMemo(
    () => ({
      count: filtered.length,
      reached: filtered.reduce((s, p) => s + (p.beneficiariesReached || 0), 0),
      target: filtered.reduce((s, p) => s + (p.beneficiariesTarget || 0), 0),
      budget: filtered.reduce((s, p) => s + (p.budget || 0), 0),
      reports: filtered.reduce((s, p) => s + p.reportsCount, 0),
    }),
    [filtered],
  )

  const toggleDomain = (d: Domain) => setDomains((cur) => (cur.includes(d) ? cur.filter((x) => x !== d) : [...cur, d]))
  const hasFilters = domains.length > 0 || status !== "ALL" || territory !== "ALL" || q !== ""
  const reset = () => { setDomains([]); setStatus("ALL"); setTerritory("ALL"); setQ(""); setSelected(null) }

  return (
    <div className="space-y-8">
      {/* Filtres */}
      <div className="space-y-4">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrer par domaine">
          <button
            type="button"
            onClick={() => setDomains([])}
            aria-pressed={domains.length === 0}
            className={cn("rounded-full px-4 py-2 text-[14px] transition-colors", domains.length === 0 ? "bg-ink text-white" : "bg-canvas text-ink hover:bg-[#e8e8ed]")}
          >
            Tous
          </button>
          {DOMAIN_KEYS.map((k) => {
            const active = domains.includes(k)
            return (
              <button
                key={k}
                type="button"
                onClick={() => toggleDomain(k)}
                aria-pressed={active}
                className={cn("flex items-center gap-2 rounded-full px-4 py-2 text-[14px] transition-colors", active ? "bg-ink text-white" : "bg-canvas text-ink hover:bg-[#e8e8ed]")}
              >
                <span className="size-2 rounded-full" style={{ background: DOMAINS[k].color }} aria-hidden />
                {DOMAINS[k].short}
              </button>
            )
          })}
        </div>
        <div className="grid gap-3 md:grid-cols-[1fr_200px_220px]">
          <label className="relative">
            <span className="sr-only">Rechercher</span>
            <Search className="absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-ink-3" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Projet, lieu ou bailleur"
              className="h-11 w-full rounded-xl bg-canvas pr-4 pl-10 text-[15px] text-ink outline-none placeholder:text-ink-3 focus-visible:ring-2 focus-visible:ring-brand"
            />
          </label>
          <Select value={status} onValueChange={(v) => setStatus(v as ProjectStatus | "ALL")}>
            <SelectTrigger className="!h-11 w-full rounded-xl border-0 bg-canvas text-[15px] shadow-none"><SelectValue placeholder="Statut" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">Tous les statuts</SelectItem>
              {Object.entries(PROJECT_STATUS).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={territory} onValueChange={setTerritory}>
            <SelectTrigger className="!h-11 w-full rounded-xl border-0 bg-canvas text-[15px] shadow-none"><SelectValue placeholder="Territoire" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">Tous les territoires</SelectItem>
              {territories.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Chiffres de la sélection */}
      <dl className="grid grid-cols-2 gap-y-6 border-y border-hairline py-6 md:grid-cols-4">
        {[
          { label: "projets", value: fmtNumber(totals.count) },
          { label: `personnes touchées sur ${fmtNumber(totals.target)} visées`, value: fmtNumber(totals.reached) },
          { label: "de budget cumulé", value: fmtMoney(totals.budget) },
          { label: "rapports à télécharger", value: fmtNumber(totals.reports) },
        ].map(({ label, value }, i) => (
          <div key={label} className={cn("px-1 md:px-5", i > 0 && "md:border-l md:border-hairline")}>
            <dd className="text-[28px] leading-none font-semibold tracking-[-0.024em] text-ink">{value}</dd>
            <dt className="mt-1.5 text-[13px] text-ink-2">{label}</dt>
          </div>
        ))}
      </dl>

      {/* Carte + liste */}
      <div className="grid gap-4 lg:grid-cols-[1fr_360px]">
        <div className="overflow-hidden rounded-[28px] bg-canvas">
          <ProjectsMap projects={filtered} center={center} zoom={zoom} height={620} selected={selected} onSelect={setSelected} scrollWheelZoom />
        </div>
        <div className="flex max-h-[620px] flex-col overflow-hidden rounded-[28px] bg-canvas">
          <div className="flex items-center justify-between px-5 pt-5 pb-3">
            <span className="text-[15px] font-semibold text-ink">{filtered.length} projet{filtered.length > 1 ? "s" : ""}</span>
            {hasFilters && <button type="button" onClick={reset} className="link-more text-[13px]">Tout afficher</button>}
          </div>
          <ul className="mx-3 mb-3 flex-1 overflow-y-auto rounded-2xl bg-white">
            {filtered.length === 0 && <li className="p-8 text-center text-[15px] text-ink-2">Aucun projet ne correspond à ces filtres.</li>}
            {filtered.map((p, i) => {
              const d = DOMAINS[p.domain]
              const active = selected?.id === p.id
              return (
                <li key={p.id} className={cn(i > 0 && "border-t border-border")}>
                  <button type="button" onClick={() => setSelected(p)} aria-current={active || undefined} className={cn("flex w-full gap-3 px-4 py-3.5 text-left transition-colors hover:bg-canvas", active && "bg-brand-light")}>
                    <span className="mt-1.5 size-2.5 shrink-0 rounded-full" style={{ background: d.color }} aria-hidden />
                    <span className="min-w-0">
                      <span className="block text-[15px] leading-snug font-medium text-ink">{p.title}</span>
                      <span className="mt-0.5 block text-[13px] text-ink-2">{[p.territory, PROJECT_STATUS[p.status]].filter(Boolean).join(" · ")}</span>
                      {active && <Link href={`/projets/${p.slug}`} className="link-more mt-1.5 inline-block text-[13px]">Ouvrir la fiche ›</Link>}
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
        </div>
      </div>
    </div>
  )
}
