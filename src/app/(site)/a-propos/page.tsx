import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { PageHero, SectionTitle } from "@/components/site/blocks"
import { getSettings } from "@/lib/settings"

export const metadata: Metadata = { title: "Qui sommes-nous" }

const VALUES = [
  { t: "Dignité", d: "Chaque personne que nous rencontrons garde la maîtrise de ses choix. Nous ne prenons aucune photo, aucun témoignage sans son accord." },
  { t: "Honnêteté", d: "Chaque dollar reçu est suivi, justifié et publié. Nos comptes sont contrôlés chaque année par des commissaires indépendants." },
  { t: "Équité", d: "Nous allons d'abord vers ceux que l'on oublie : orphelins, femmes seules, personnes vivant avec un handicap, familles déplacées." },
  { t: "Proximité", d: "Nous travaillons avec les comités et les leaders locaux : les solutions se construisent avec les communautés, jamais à leur place." },
  { t: "Exigence", d: "Nous mesurons nos résultats, nous les publions, et nous changeons de méthode quand elle ne marche pas." },
  { t: "Protection", d: "Tolérance zéro pour l'exploitation, les abus et la fraude. Toute alerte est traitée, en toute confidentialité." },
]

const ORGANS = [
  ["Assemblée Générale", "Tous les membres. Elle fixe les grandes orientations, adopte les budgets et élit les autres organes."],
  ["Conseil d'Administration", "Cinq membres bénévoles. Il oriente la stratégie et contrôle la gestion de la Coordination."],
  ["Commissariat aux Comptes", "Deux commissaires indépendants. Ils vérifient les comptes et en rendent compte chaque année."],
  ["Coordination Exécutive", "L'équipe salariée : direction des programmes, cinq départements techniques, administration et finances."],
]

export default async function AboutPage() {
  const s = await getSettings()
  return (
    <>
      <PageHero
        kicker="Qui sommes-nous"
        title="Une organisation née à Bukavu, pour le Sud-Kivu."
        subtitle={`${s.site_fullname} : une ONG de droit congolais, humanitaire et apolitique, qui accompagne les familles vulnérables de la province.`}
      />

      <section className="mx-auto grid max-w-[1080px] gap-4 px-5 pb-20 md:grid-cols-2">
        {[
          { t: "Notre vision", d: s.vision },
          { t: "Notre mission", d: s.mission },
        ].map(({ t, d }) => (
          <div key={t} className="rounded-[28px] bg-canvas p-8 md:p-10">
            <h2 className="t-eyebrow text-brand-dark">{t}</h2>
            <p className="mt-4 text-[21px] leading-[1.4] font-medium tracking-[-0.016em] text-ink">{d}</p>
          </div>
        ))}
      </section>

      <section className="border-t border-hairline">
        <div className="mx-auto max-w-[1080px] px-5 py-20 md:py-28">
          <SectionTitle kicker="Nos valeurs" title="Ce qui guide nos décisions, au quotidien." />
          <div className="grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {VALUES.map(({ t, d }) => (
              <div key={t} className="border-t border-hairline pt-5">
                <h3 className="t-title text-ink">{t}</h3>
                <p className="mt-2 text-[15px] leading-[1.55] text-ink-2">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-canvas py-20 md:py-28">
        <div className="mx-auto max-w-[1080px] px-5">
          <SectionTitle kicker="Gouvernance" title="Qui décide, qui contrôle, qui agit.">
            Nos statuts séparent nettement l'orientation, le contrôle et la gestion quotidienne.
          </SectionTitle>
          <div className="grid gap-x-8 gap-y-8 md:grid-cols-4">
            {ORGANS.map(([t, d]) => (
              <div key={t} className="border-t border-ink pt-4">
                <h3 className="text-[17px] font-semibold tracking-[-0.016em] text-ink">{t}</h3>
                <p className="mt-2 text-[14px] leading-[1.5] text-ink-2">{d}</p>
              </div>
            ))}
          </div>
          <figure className="mt-14 overflow-hidden rounded-[28px] bg-white p-4 md:p-8">
            <Image src="/img/organigramme.png" alt="Organigramme de l'ORESADE : Assemblée Générale, Conseil d'Administration, Commissariat aux Comptes, Coordination Exécutive, Direction des Programmes et cinq départements." width={1500} height={829} className="h-auto w-full" />
            <figcaption className="t-caption mt-4 text-center">Organigramme de l'ORESADE, tel qu'adopté par l'Assemblée Générale constitutive.</figcaption>
          </figure>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {[
              { role: "Présidente du Conseil d'Administration", name: s.chair_name },
              { role: "Coordonnateur National", name: s.coordinator_name },
            ].map(({ role, name }) => (
              <div key={role} className="rounded-[28px] bg-white p-8">
                <p className="text-[14px] text-ink-2">{role}</p>
                <p className="mt-1 text-[24px] font-semibold tracking-[-0.02em] text-ink">{name}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1080px] px-5 py-24 text-center">
        <h2 className="t-headline text-ink">Envie d'en savoir plus ?</h2>
        <p className="t-lead mx-auto mt-4 max-w-[34rem]">Nos statuts, nos comptes et nos rapports sont publics.</p>
        <div className="mt-7 flex flex-wrap justify-center gap-x-7 gap-y-3 text-[17px]">
          <Link href="/rapports" className="link-more">Consulter les rapports ›</Link>
          <Link href="/contact" className="link-more">Écrire à l'équipe ›</Link>
        </div>
      </section>
    </>
  )
}
