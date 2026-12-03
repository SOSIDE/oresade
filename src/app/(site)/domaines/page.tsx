import type { Metadata } from "next"
import Link from "next/link"
import { BookOpen, HeartPulse, Leaf, PiggyBank, Sprout } from "lucide-react"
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
      <PageHero
        kicker="Domaines d'intervention"
        title="Cinq domaines, une même famille."
        subtitle="Un enfant qui mange à sa faim apprend mieux. Une mère qui épargne paie l'école. Un champ bien tenu protège la colline. C'est pourquoi nous travaillons sur les cinq à la fois."
      />
      <div className="mx-auto max-w-[1080px] space-y-4 px-5 pb-24">
        {DOMAIN_KEYS.map((k) => {
          const d = DOMAINS[k]
          const Icon = ICONS[k]
          const n = countOf(k)
          return (
            <section key={k} id={k.toLowerCase()} className="grid gap-8 rounded-[28px] bg-canvas p-8 md:grid-cols-[1fr_1.3fr] md:p-12">
              <div className="flex flex-col">
                <Icon className="size-9" strokeWidth={1.5} style={{ color: d.color }} aria-hidden />
                <h2 className="mt-6 text-[32px] leading-[1.1] font-semibold tracking-[-0.026em] text-ink">{d.label}</h2>
                <p className="mt-4 text-[17px] leading-[1.5] text-ink-2">{d.description}</p>
                <div className="mt-auto flex items-baseline gap-5 pt-8">
                  <span className="text-[15px] text-ink-2"><span className="text-[32px] font-semibold tracking-[-0.024em] text-ink">{n}</span> projet{n > 1 ? "s" : ""}</span>
                  <Link href={`/projets?domaine=${k}`} className="link-more text-[17px]">Voir sur la carte ›</Link>
                </div>
              </div>
              <div className="rounded-2xl bg-white p-6 md:p-8">
                <h3 className="text-[13px] font-semibold text-ink-2">Nos objectifs</h3>
                <ul className="mt-2">
                  {OBJECTIVES[k].map((o) => (
                    <li key={o} className="flex gap-3 border-b border-border py-3.5 text-[15px] leading-[1.5] text-ink last:border-0">
                      <span className="mt-2 size-1.5 shrink-0 rounded-full" style={{ background: d.color }} aria-hidden />
                      {o}
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          )
        })}
      </div>
    </>
  )
}
