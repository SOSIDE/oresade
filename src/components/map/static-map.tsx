/* eslint-disable @next/next/no-img-element -- tuiles cartographiques externes, déjà optimisées */
import { cn } from "@/lib/utils"

const TILE = 256

/** Conversion latitude/longitude → coordonnées de tuile (projection Web Mercator). */
function toTile(lat: number, lng: number, z: number) {
  const n = 2 ** z
  const x = ((lng + 180) / 360) * n
  const r = (lat * Math.PI) / 180
  const y = ((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2) * n
  return { x, y }
}

/**
 * Extrait de carte statique (tuiles OpenStreetMap) centré sur un lieu,
 * rendu côté serveur sans JavaScript. Sert de couverture aux projets sans photo.
 */
export function StaticMap({
  lat,
  lng,
  zoom = 9,
  color = "#009edb",
  label,
  className,
  size = "md",
}: {
  lat: number
  lng: number
  zoom?: number
  color?: string
  label?: string | null
  className?: string
  /** md : cartes et vignettes (≤ 1 000 px) ; lg : bandeaux pleine largeur (≤ 1 500 px) */
  size?: "md" | "lg"
}) {
  const COLS = size === "lg" ? 7 : 5
  const ROWS = size === "lg" ? 5 : 3
  const { x, y } = toTile(lat, lng, zoom)
  const tx = Math.floor(x)
  const ty = Math.floor(y)
  // Position du point dans la mosaïque, pour le placer au centre du cadre
  const px = (x - tx + Math.floor(COLS / 2)) * TILE
  const py = (y - ty + Math.floor(ROWS / 2)) * TILE
  const tiles: { key: string; src: string; left: number; top: number }[] = []
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const cx = tx - Math.floor(COLS / 2) + c
      const cy = ty - Math.floor(ROWS / 2) + r
      tiles.push({
        key: `${cx}-${cy}`,
        src: `https://tile.openstreetmap.org/${zoom}/${cx}/${cy}.png`,
        left: c * TILE,
        top: r * TILE,
      })
    }
  }
  return (
    <div className={cn("relative overflow-hidden bg-[#e9eef2]", className)} role="img" aria-label={label ? `Carte : ${label}` : "Carte de localisation"}>
      <div className="map-tiles absolute" style={{ left: `calc(50% - ${px}px)`, top: `calc(50% - ${py}px)`, width: COLS * TILE, height: ROWS * TILE }}>
        {tiles.map((t) => (
          <img key={t.key} src={t.src} alt="" width={TILE} height={TILE} loading="lazy" decoding="async" draggable={false} className="absolute max-w-none select-none" style={{ left: t.left, top: t.top, width: TILE, height: TILE }} />
        ))}
      </div>
      {/* Repère : halo + point à la couleur du domaine */}
      <span className="absolute top-1/2 left-1/2 size-12 -translate-1/2 rounded-full opacity-20" style={{ background: color }} />
      <span className="absolute top-1/2 left-1/2 size-4 -translate-1/2 rounded-full border-[3px] border-white shadow-[0_1px_6px_rgba(0,0,0,0.35)]" style={{ background: color }} />
      {label && (
        <span className="absolute bottom-3 left-3 rounded-full bg-white/85 px-2.5 py-1 text-[12px] font-medium text-ink shadow-sm backdrop-blur-md">
          {label}
        </span>
      )}
      <span className="absolute right-2 bottom-1.5 text-[9px] text-ink/50">© OpenStreetMap</span>
    </div>
  )
}
