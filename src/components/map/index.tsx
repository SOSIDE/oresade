"use client"

import dynamic from "next/dynamic"

// Leaflet n'est utilisable que dans le navigateur : chargement sans rendu serveur.
const Loading = () => <div className="flex h-full min-h-64 w-full items-center justify-center rounded-xl bg-muted text-sm text-muted-foreground">Chargement de la carte…</div>

export const ProjectsMap = dynamic(() => import("./projects-map-inner"), { ssr: false, loading: Loading })
export const LocationPicker = dynamic(() => import("./location-picker-inner"), { ssr: false, loading: Loading })
