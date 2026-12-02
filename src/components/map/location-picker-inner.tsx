"use client"

import "leaflet/dist/leaflet.css"
import { CircleMarker, MapContainer, TileLayer, useMapEvents } from "react-leaflet"
import { AutoResize } from "./projects-map-inner"

function ClickHandler({ onPick }: { onPick: (lat: number, lng: number) => void }) {
  useMapEvents({ click: (e) => onPick(Number(e.latlng.lat.toFixed(5)), Number(e.latlng.lng.toFixed(5))) })
  return null
}

/** Carte de la console : cliquer pour placer le projet. */
export default function LocationPickerInner({
  lat,
  lng,
  color = "#009edb",
  onPick,
}: {
  lat: number | null
  lng: number | null
  color?: string
  onPick: (lat: number, lng: number) => void
}) {
  const center: [number, number] = lat != null && lng != null ? [lat, lng] : [-2.85, 28.75]
  return (
    <MapContainer center={center} zoom={lat != null ? 10 : 8} style={{ height: 340, width: "100%" }} className="rounded-lg border">
      <TileLayer attribution='&copy; OpenStreetMap' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
      <AutoResize />
      <ClickHandler onPick={onPick} />
      {lat != null && lng != null && (
        <CircleMarker center={[lat, lng]} radius={11} pathOptions={{ color: "#fff", weight: 3, fillColor: color, fillOpacity: 0.95 }} />
      )}
    </MapContainer>
  )
}
