import type { Domain, ProjectStatus } from "@prisma/client"

/** Données d'un projet transmises aux cartes (sérialisables). */
export type MapProject = {
  id: string
  slug: string
  title: string
  domain: Domain
  status: ProjectStatus
  territory: string | null
  locationName: string | null
  lat: number
  lng: number
  summary: string | null
  donor: string | null
  budget: number | null
  currency: string
  beneficiariesTarget: number | null
  beneficiariesReached: number | null
  womenPct: number | null
  startDate: string | null
  endDate: string | null
  reportsCount: number
}
