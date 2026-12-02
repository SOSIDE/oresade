import type { Metadata } from "next"
import type { Domain } from "@prisma/client"
import { PageHero } from "@/components/site/blocks"
import { getMapProjects } from "@/lib/queries"
import { getSettings } from "@/lib/settings"
import { DOMAIN_KEYS } from "@/lib/constants"
import { ProjectsExplorer } from "./projects-explorer"

export const metadata: Metadata = { title: "Projets & carte" }

export default async function ProjetsPage({ searchParams }: { searchParams: Promise<{ domaine?: string }> }) {
  const { domaine } = await searchParams
  const [projects, s] = await Promise.all([getMapProjects(), getSettings()])
  const initialDomain = DOMAIN_KEYS.includes(domaine as Domain) ? (domaine as Domain) : undefined
  return (
    <>
      <PageHero kicker="Projets & carte" title="Nos interventions sur le terrain" subtitle="Explorez nos projets par domaine, statut ou territoire, et consultez leurs données et rapports." />
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <ProjectsExplorer
          projects={projects}
          center={[Number(s.map_center_lat), Number(s.map_center_lng)]}
          zoom={Number(s.map_zoom)}
          initialDomain={initialDomain}
        />
      </section>
    </>
  )
}
