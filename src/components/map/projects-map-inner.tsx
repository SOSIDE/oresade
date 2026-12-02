"use client"

import "leaflet/dist/leaflet.css"
import { useEffect } from "react"
import { CircleMarker, MapContainer, Popup, TileLayer, Tooltip, useMap } from "react-leaflet"
import L from "leaflet"
import { DOMAINS, PROJECT_STATUS } from "@/lib/constants"
import { fmtMoney, fmtNumber } from "@/lib/format"
import type { MapProject } from "./types"

/** Recalcule la taille de la carte quand son conteneur change (chargement dynamique, grille responsive). */
export function AutoResize({ onResize }: { onResize?: () => void }) {
  const map = useMap()
  useEffect(() => {
    const el = map.getContainer()
    const ro = new ResizeObserver(() => {
      map.invalidateSize()
      onResize?.()
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [map, onResize])
  return null
}

function FitBounds({ projects, fit }: { projects: MapProject[]; fit: boolean }) {
  const map = useMap()
  useEffect(() => {
    if (!fit || projects.length === 0) return
    const doFit = () => {
      map.invalidateSize()
      const bounds = L.latLngBounds(projects.map((p) => [p.lat, p.lng] as [number, number]))
      map.fitBounds(bounds, { padding: [40, 40], maxZoom: 10 })
    }
    doFit()
    // Second passage une fois la mise en page stabilisée
    const t = setTimeout(doFit, 250)
    return () => clearTimeout(t)
  }, [projects, fit, map])
  return null
}

function FlyTo({ target }: { target?: MapProject | null }) {
  const map = useMap()
  useEffect(() => {
    if (target) map.flyTo([target.lat, target.lng], Math.max(map.getZoom(), 10), { duration: 0.8 })
  }, [target, map])
  return null
}

export default function ProjectsMapInner({
  projects,
  center,
  zoom,
  height = 520,
  fit = true,
  selected,
  onSelect,
  scrollWheelZoom = false,
}: {
  projects: MapProject[]
  center: [number, number]
  zoom: number
  height?: number | string
  fit?: boolean
  selected?: MapProject | null
  onSelect?: (p: MapProject) => void
  scrollWheelZoom?: boolean
}) {
  return (
    <MapContainer center={center} zoom={zoom} scrollWheelZoom={scrollWheelZoom} style={{ height, width: "100%" }} className="rounded-xl">
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <AutoResize />
      <FitBounds projects={projects} fit={fit} />
      <FlyTo target={selected} />
      {projects.map((p) => {
        const d = DOMAINS[p.domain]
        const active = selected?.id === p.id
        const reach = p.beneficiariesTarget ? Math.min(100, Math.round(((p.beneficiariesReached || 0) / p.beneficiariesTarget) * 100)) : null
        return (
          <CircleMarker
            key={p.id}
            center={[p.lat, p.lng]}
            radius={active ? 13 : 10}
            pathOptions={{ color: "#fff", weight: 2.5, fillColor: d.color, fillOpacity: 0.92 }}
            eventHandlers={{ click: () => onSelect?.(p) }}
          >
            <Tooltip direction="top" offset={[0, -8]}>{p.title}</Tooltip>
            <Popup minWidth={260} maxWidth={300}>
              <div className="space-y-2 text-[13px] leading-snug">
                <div className="flex items-center gap-2">
                  <span className="inline-block size-2.5 rounded-full" style={{ background: d.color }} />
                  <span className="font-semibold" style={{ color: d.color }}>{d.short}</span>
                  <span className="ml-auto rounded bg-slate-100 px-1.5 py-0.5 text-[11px]">{PROJECT_STATUS[p.status]}</span>
                </div>
                <div className="text-[15px] font-bold text-[#0b3c6e]">{p.title}</div>
                <div className="text-slate-600">📍 {[p.locationName, p.territory].filter(Boolean).join(", ")}</div>
                {p.summary && <p className="!my-1 text-slate-700">{p.summary}</p>}
                <table className="w-full text-[12px]">
                  <tbody>
                    <tr><td className="pr-2 text-slate-500">Bailleur</td><td className="font-medium">{p.donor || "—"}</td></tr>
                    <tr><td className="pr-2 text-slate-500">Budget</td><td className="font-medium">{fmtMoney(p.budget, p.currency)}</td></tr>
                    <tr><td className="pr-2 text-slate-500">Bénéficiaires</td><td className="font-medium">{fmtNumber(p.beneficiariesReached)} / {fmtNumber(p.beneficiariesTarget)}</td></tr>
                    {p.womenPct != null && <tr><td className="pr-2 text-slate-500">Femmes</td><td className="font-medium">{p.womenPct} %</td></tr>}
                    <tr><td className="pr-2 text-slate-500">Rapports</td><td className="font-medium">{p.reportsCount}</td></tr>
                  </tbody>
                </table>
                {reach != null && (
                  <div>
                    <div className="h-1.5 w-full rounded bg-slate-200"><div className="h-1.5 rounded" style={{ width: `${reach}%`, background: d.color }} /></div>
                    <div className="mt-0.5 text-[11px] text-slate-500">{reach} % de la cible atteinte</div>
                  </div>
                )}
                <a href={`/projets/${p.slug}`} className="!text-white inline-block rounded bg-[#0b3c6e] px-3 py-1.5 text-[12px] font-semibold no-underline">
                  Voir le projet →
                </a>
              </div>
            </Popup>
          </CircleMarker>
        )
      })}
    </MapContainer>
  )
}
