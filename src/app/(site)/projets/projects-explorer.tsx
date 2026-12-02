"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { FileText, MapPin, Search, Users, Wallet, X } from "lucide-react"
import type { Domain, ProjectStatus } from "@prisma/client"
import { ProjectsMap } from "@/components/map"
import type { MapProject } from "@/components/map/types"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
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
    <div className="space-y-6">
      {/* Filtres */}
      <div className="rounded-xl border bg-card p-4 shadow-sm">
        <div className="flex flex-wrap gap-2">
          {DOMAIN_KEYS.map((k) => {
            const active = domains.includes(k)
            return (
              <button
                key={k}
                type="button"
                onClick={() => toggleDomain(k)}
                aria-pressed={active}
                className={cn("flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-medium transition", active ? "text-white" : "bg-white text-slate-700 hover:bg-muted")}
                style={active ? { background: DOMAINS[k].color, borderColor: DOMAINS[k].color } : undefined}
              >
                <span className="size-2.5 rounded-full" style={{ background: active ? "#fff" : DOMAINS[k].color }} />
                {DOMAINS[k].short}
              </button>
            )
          })}
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-[1fr_200px_220px_auto]">
          <div className="relative">
            <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher un projet, un lieu, un bailleur…" className="pl-9" />
          </div>
          <Select value={status} onValueChange={(v) => setStatus(v as ProjectStatus | "ALL")}>
            <SelectTrigger className="w-full"><SelectValue placeholder="Statut" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">Tous les statuts</SelectItem>
              {Object.entries(PROJECT_STATUS).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={territory} onValueChange={setTerritory}>
            <SelectTrigger className="w-full"><SelectValue placeholder="Territoire" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">Tous les territoires</SelectItem>
              {territories.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
            </SelectContent>
          </Select>
          <Button variant="ghost" onClick={reset} disabled={!hasFilters}><X /> Réinitialiser</Button>
        </div>
      </div>

      {/* Indicateurs de la sélection */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {[
          { label: "Projets", value: fmtNumber(totals.count), Icon: MapPin },
          { label: "Bénéficiaires atteints", value: `${fmtNumber(totals.reached)} / ${fmtNumber(totals.target)}`, Icon: Users },
          { label: "Budget cumulé", value: fmtMoney(totals.budget), Icon: Wallet },
          { label: "Rapports disponibles", value: fmtNumber(totals.reports), Icon: FileText },
        ].map(({ label, value, Icon }) => (
          <div key={label} className="flex items-center gap-3 rounded-xl border bg-card p-4">
            <Icon className="size-5 shrink-0 text-brand" />
            <div className="min-w-0">
              <div className="truncate text-lg font-bold text-navy">{value}</div>
              <div className="text-xs text-muted-foreground">{label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Carte + liste */}
      <div className="grid gap-4 lg:grid-cols-[1fr_380px]">
        <div className="overflow-hidden rounded-xl border bg-white p-1.5 shadow-sm">
          <ProjectsMap projects={filtered} center={center} zoom={zoom} height={600} selected={selected} onSelect={setSelected} scrollWheelZoom />
        </div>
        <div className="flex max-h-[612px] flex-col overflow-hidden rounded-xl border bg-card shadow-sm">
          <div className="border-b px-4 py-3 text-sm font-semibold text-navy">{filtered.length} projet(s)</div>
          <ul className="flex-1 divide-y overflow-y-auto">
            {filtered.length === 0 && <li className="p-6 text-center text-sm text-muted-foreground">Aucun projet ne correspond à ces filtres.</li>}
            {filtered.map((p) => {
              const d = DOMAINS[p.domain]
              return (
                <li key={p.id}>
                  <button
                    type="button"
                    onClick={() => setSelected(p)}
                    className={cn("w-full border-l-4 px-4 py-3 text-left transition hover:bg-muted", selected?.id === p.id && "bg-brand-light")}
                    style={{ borderLeftColor: d.color }}
                  >
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-semibold" style={{ color: d.color }}>{d.short}</span>
                      <Badge variant="secondary" className="ml-auto text-[10px]">{PROJECT_STATUS[p.status]}</Badge>
                    </div>
                    <div className="mt-1 font-semibold text-navy">{p.title}</div>
                    <div className="mt-0.5 text-xs text-muted-foreground">{[p.locationName, p.territory].filter(Boolean).join(", ")}</div>
                  </button>
                  {selected?.id === p.id && (
                    <div className="bg-brand-light px-4 pb-3">
                      <Link href={`/projets/${p.slug}`} className="text-sm font-semibold text-brand-dark underline">Ouvrir la fiche complète →</Link>
                    </div>
                  )}
                </li>
              )
            })}
          </ul>
        </div>
      </div>
    </div>
  )
}
