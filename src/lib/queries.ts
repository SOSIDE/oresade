import "server-only"
import { prisma } from "@/lib/prisma"
import type { MapProject } from "@/components/map/types"

/** Projets publiés et géolocalisés, prêts pour les cartes. */
export async function getMapProjects(): Promise<MapProject[]> {
  const rows = await prisma.project.findMany({
    where: { published: true, lat: { not: null }, lng: { not: null } },
    orderBy: { startDate: "desc" },
    include: { _count: { select: { reports: { where: { visibility: "PUBLIC" } } } } },
  })
  return rows.map((p) => ({
    id: p.id,
    slug: p.slug,
    title: p.title,
    domain: p.domain,
    status: p.status,
    territory: p.territory,
    locationName: p.locationName,
    lat: p.lat as number,
    lng: p.lng as number,
    summary: p.summary,
    donor: p.donor,
    budget: p.budget,
    currency: p.currency,
    beneficiariesTarget: p.beneficiariesTarget,
    beneficiariesReached: p.beneficiariesReached,
    womenPct: p.womenPct,
    startDate: p.startDate?.toISOString() ?? null,
    endDate: p.endDate?.toISOString() ?? null,
    reportsCount: p._count.reports,
  }))
}
