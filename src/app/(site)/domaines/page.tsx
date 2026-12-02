import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRight, BookOpen, CheckCircle2, HeartPulse, Leaf, PiggyBank, Sprout } from "lucide-react"
import { PageHero } from "@/components/site/blocks"
import { prisma } from "@/lib/prisma"
import { DOMAINS, DOMAIN_KEYS } from "@/lib/constants"

export const metadata: Metadata = { title: "Domaines d'intervention" }

const ICONS = { EDUCATION: BookOpen, SANTE: HeartPulse, AGRO: Sprout, AVEC: PiggyBank, ENVIRONNEMENT: Leaf }

// Objectifs spécifiques repris de l'article 10 des Statuts
const OBJECTIVES = {
  EDUCATION: [
    "Faciliter la scolarisation, le maintien et la protection des enfants orphelins et vulnérables (OEV).",
    "Construire, réhabiliter et équiper les infrastructures scolaires pour des environnements d'apprentissage sûrs et inclusifs.",
    "Promouvoir une éducation de qualité et renforcer les capacités du personnel enseignant.",
    "Encadrer le programme « Walimu Kesho » (épargne et crédit des enseignants) pour la résilience financière et la préparation de la retraite.",
  ],
  SANTE: [
    "Améliorer l'accès aux soins de santé primaires et à la prévention dans les zones touchées par les crises ou l'isolement.",
    "Offrir une prise en charge holistique (médicale, psychosociale, juridique, socio-économique) aux survivant(e)s de VBG.",
    "Sensibiliser les communautés à l'hygiène (WASH) et à la santé de la reproduction.",
  ],
  AGRO: [
    "Renforcer la résilience alimentaire des ménages par une production agricole durable et l'accès aux intrants de qualité.",
    "Lutter contre la malnutrition par des initiatives communautaires et l'appui aux petits producteurs.",
    "Structurer les filières agricoles locales pour stimuler l'économie et les marchés locaux.",
  ],
  AVEC: [
    "Mettre en place, accompagner et former les Associations Villageoises d'Épargne et de Crédit (AVEC).",
    "Renforcer l'éducation financière et l'esprit d'entreprise des femmes, des jeunes et des parents vulnérables.",
    "Appuyer les activités génératrices de revenus (AGR) pour l'autonomie des ménages.",
  ],
  ENVIRONNEMENT: [
    "Intégrer la gestion durable des ressources naturelles et l'agroforesterie dans les pratiques communautaires.",
    "Promouvoir les énergies alternatives et des solutions écologiques face au changement climatique.",
  ],
} as const

export default async function DomainesPage() {
  const counts = await prisma.project.groupBy({ by: ["domain"], where: { published: true }, _count: true })
  const countOf = (k: string) => counts.find((c) => c.domain === k)?._count ?? 0
  return (
    <>
      <PageHero kicker="Domaines d'intervention" title="Cinq domaines stratégiques interconnectés" subtitle="De l'assistance d'urgence au développement durable, une réponse intégrée aux besoins des communautés." />
      <div className="mx-auto max-w-7xl space-y-8 px-4 py-14 sm:px-6">
        {DOMAIN_KEYS.map((k, i) => {
          const d = DOMAINS[k]
          const Icon = ICONS[k]
          return (
            <section key={k} id={k.toLowerCase()} className="grid overflow-hidden rounded-2xl border bg-card shadow-sm md:grid-cols-[280px_1fr]">
              <div className="flex flex-col justify-between gap-6 p-8 text-white" style={{ background: d.color }}>
                <div>
                  <span className="text-sm font-semibold opacity-80">Domaine {i + 1}</span>
                  <Icon className="mt-3 size-12" />
                </div>
                <div>
                  <div className="text-4xl font-bold">{countOf(k)}</div>
                  <div className="text-sm opacity-90">projet(s)</div>
                </div>
              </div>
              <div className="p-8">
                <h2 className="text-2xl font-bold text-navy">{d.label}</h2>
                <p className="mt-2 text-muted-foreground">{d.description}</p>
                <ul className="mt-5 space-y-2.5">
                  {OBJECTIVES[k].map((o) => (
                    <li key={o} className="flex gap-2 text-sm text-slate-700"><CheckCircle2 className="mt-0.5 size-4 shrink-0" style={{ color: d.color }} />{o}</li>
                  ))}
                </ul>
                <Link href={`/projets?domaine=${k}`} className="mt-6 inline-flex items-center gap-1 text-sm font-semibold" style={{ color: d.color }}>
                  Voir les projets sur la carte <ArrowRight className="size-4" />
                </Link>
              </div>
            </section>
          )
        })}
      </div>
    </>
  )
}
