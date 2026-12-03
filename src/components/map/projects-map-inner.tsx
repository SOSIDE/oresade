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

/**
 * Cadre la carte sur les projets, puis recadre à chaque changement de taille du conteneur
 * (grille qui se met en place, rotation d'écran…) tant que le visiteur n'a pas touché à la carte.
 */
function FitBounds({ projects, fit }: { projects: MapProject[]; fit: boolean }) {
  const map = useMap()
  useEffect(() => {
    if (!fit || projects.length === 0) return
    const el = map.getContainer()
    let userMoved = false
    let timer: ReturnType<typeof setTimeout> | undefined
    const doFit = () => {
      map.invalidateSize()
      const bounds = L.latLngBounds(projects.map((p) => [p.lat, p.lng] as [number, number]))
      map.fitBounds(bounds, { padding: [48, 48], maxZoom: 10, animate: false })
    }
    const schedule = () => {
      if (userMoved) return
      clearTimeout(timer)
      timer = setTimeout(doFit, 120)
    }
    const markMoved = () => { userMoved = true }
    doFit()
    schedule()
    const ro = new ResizeObserver(schedule)
    ro.observe(el)
    el.addEventListener("pointerdown", markMoved)
    el.addEventListener("wheel", markMoved, { passive: true })
    return () => {
      clearTimeout(timer)
      ro.disconnect()
      el.removeEventListener("pointerdown", markMoved)
      el.removeEventListener("wheel", markMoved)
    }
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
    <MapContainer center={center} zoom={zoom} scrollWheelZoom={scrollWheelZoom} style={{ height, width: "100%" }}>
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        maxZoom={19}
      />
      <AutoResize />
      <FitBounds projects={projects} fit={fit} />
      <FlyTo target={selected} />
      {projects.map((p) => {
        const d = DOMAINS[p.domain]
        const active = selected?.id === p.id
        const reach = p.beneficiariesTarget ? Math.min(100, Math.round(((p.beneficiariesReached || 0) / p.beneficiariesTarget) * 100)) : null
        const place = [p.locationName, p.territory].filter(Boolean).join(" · ")
        return (
          <CircleMarker
            key={p.id}
            center={[p.lat, p.lng]}
            radius={active ? 11 : 8}
            pathOptions={{ color: "#fff", weight: 3, fillColor: d.color, fillOpacity: 1 }}
            eventHandlers={{ click: () => onSelect?.(p) }}
          >
            <Tooltip direction="top" offset={[0, -8]}>{p.title}</Tooltip>
            <Popup minWidth={260} maxWidth={290}>
              <div className="text-[13px] leading-snug text-[#1d1d1f]">
                <div className="flex items-center justify-between gap-2 text-[12px]">
                  <span className="flex items-center gap-1.5 font-medium text-[#6e6e73]"><span className="size-2 rounded-full" style={{ background: d.color }} />{d.short}</span>
                  <span className="text-[#86868b]">{PROJECT_STATUS[p.status]}</span>
                </div>
                <div className="mt-2 text-[17px] leading-[1.2] font-semibold tracking-[-0.016em]">{p.title}</div>
                {place && <div className="mt-1 text-[12px] text-[#6e6e73]">{place}</div>}
                <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2 border-t border-[#e5e5ea] pt-3 text-[12px]">
                  <div><dt className="text-[#86868b]">Bailleur</dt><dd className="font-medium">{p.donor || "—"}</dd></div>
                  <div><dt className="text-[#86868b]">Budget</dt><dd className="font-medium">{fmtMoney(p.budget, p.currency)}</dd></div>
                  <div><dt className="text-[#86868b]">Personnes touchées</dt><dd className="font-medium">{fmtNumber(p.beneficiariesReached)} / {fmtNumber(p.beneficiariesTarget)}</dd></div>
                  <div><dt className="text-[#86868b]">Rapports</dt><dd className="font-medium">{p.reportsCount}{p.womenPct != null ? ` · ${p.womenPct} % femmes` : ""}</dd></div>
                </dl>
                {reach != null && (
                  <div className="mt-3 h-1 overflow-hidden rounded-full bg-black/[0.07]"><div className="h-full rounded-full" style={{ width: `${reach}%`, background: d.color }} /></div>
                )}
                <a href={`/projets/${p.slug}`} className="mt-3 inline-block text-[13px] font-medium !text-[#0068a0] hover:underline">
                  Voir le projet ›
                </a>
              </div>
            </Popup>
          </CircleMarker>
        )
      })}
    </MapContainer>
  )
}
