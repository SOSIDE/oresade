import type { Metadata } from "next"
import Image from "next/image"
import { Eye, HandHeart, Scale, ShieldCheck, Sparkles, Target, Users, Handshake } from "lucide-react"
import { PageHero, SectionTitle } from "@/components/site/blocks"
import { getSettings } from "@/lib/settings"

export const metadata: Metadata = { title: "Qui sommes-nous" }

const VALUES = [
  { t: "Dignité humaine", d: "La personne, ses droits et son intégrité au centre de chaque intervention.", Icon: HandHeart },
  { t: "Intégrité et transparence", d: "Une gestion honnête, rigoureuse et redevable des ressources confiées.", Icon: Scale },
  { t: "Inclusion et équité", d: "Priorité aux plus vulnérables, sans discrimination, en intégrant le genre et le handicap.", Icon: Users },
  { t: "Participation communautaire", d: "Travailler avec les communautés, et non à leur place, pour des solutions durables.", Icon: Handshake },
  { t: "Excellence et innovation", d: "Qualité, apprentissage continu et solutions adaptées au contexte.", Icon: Sparkles },
  { t: "Protection", d: "Tolérance zéro envers l'exploitation, les abus, la fraude et la corruption.", Icon: ShieldCheck },
]

const ORGANS = [
  ["Assemblée Générale", "Organe suprême de décision : politique générale, budgets, élections, statuts."],
  ["Conseil d'Administration", "Organe d'orientation et de contrôle (5 membres) : stratégie, supervision de la Coordination."],
  ["Commissariat aux Comptes", "Contrôle financier indépendant (2 commissaires) : régularité des comptes et transparence."],
  ["Coordination Exécutive", "Gestion quotidienne et opérationnelle, appuyée par la Direction des Programmes et 5 départements techniques."],
]

export default async function AboutPage() {
  const s = await getSettings()
  return (
    <>
      <PageHero kicker="Qui sommes-nous" title={s.site_fullname} subtitle="ONG/ASBL de droit congolais, à caractère humanitaire et apolitique, dont le siège est à Bukavu, Sud-Kivu." />

      <section className="mx-auto grid max-w-7xl gap-6 px-4 py-16 sm:px-6 md:grid-cols-2">
        {[
          { t: "Notre vision", d: s.vision, Icon: Eye },
          { t: "Notre mission", d: s.mission, Icon: Target },
        ].map(({ t, d, Icon }) => (
          <div key={t} className="rounded-2xl border bg-card p-8 shadow-sm">
            <div className="mb-4 inline-flex rounded-lg bg-brand p-3 text-white"><Icon className="size-6" /></div>
            <h2 className="mb-3 text-2xl font-bold text-navy">{t}</h2>
            <p className="leading-7 text-slate-700">{d}</p>
          </div>
        ))}
      </section>

      <section className="bg-muted/60 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <SectionTitle kicker="Nos valeurs" title="Ce qui guide notre action" />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {VALUES.map(({ t, d, Icon }) => (
              <div key={t} className="rounded-xl border bg-card p-6">
                <Icon className="mb-3 size-7 text-brand" />
                <h3 className="font-semibold text-navy">{t}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <SectionTitle kicker="Gouvernance" title="Une organisation structurée et redevable">
          Nos statuts séparent clairement les fonctions d'orientation, de contrôle et de gestion.
        </SectionTitle>
        <div className="mb-10 grid gap-4 md:grid-cols-4">
          {ORGANS.map(([t, d]) => (
            <div key={t} className="rounded-xl border-t-4 border-brand bg-card p-5 shadow-sm">
              <h3 className="font-semibold text-navy">{t}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{d}</p>
            </div>
          ))}
        </div>
        <div className="overflow-hidden rounded-xl border bg-white p-4">
          <Image src="/img/organigramme.png" alt="Organigramme de l'ORESADE" width={1500} height={829} className="h-auto w-full" />
        </div>
        <div className="mt-10 grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl bg-navy p-6 text-white">
            <p className="text-sm text-sky-200">Présidente du Conseil d'Administration</p>
            <p className="mt-1 text-xl font-semibold">{s.chair_name}</p>
          </div>
          <div className="rounded-xl bg-brand p-6 text-white">
            <p className="text-sm text-sky-50">Coordonnateur National</p>
            <p className="mt-1 text-xl font-semibold">{s.coordinator_name}</p>
          </div>
        </div>
      </section>
    </>
  )
}
