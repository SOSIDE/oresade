import Image from "next/image"
import Link from "next/link"
import { ArrowRight, BookOpen, FileText, HandHeart, HeartPulse, Leaf, MapPinned, PiggyBank, Sprout, Users } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ProjectsMap } from "@/components/map"
import { ArticleCard, ProjectCard, SectionTitle } from "@/components/site/blocks"
import { prisma } from "@/lib/prisma"
import { getSettings } from "@/lib/settings"
import { getMapProjects } from "@/lib/queries"
import { DOMAINS, DOMAIN_KEYS } from "@/lib/constants"
import { fmtNumber } from "@/lib/format"

const DOMAIN_ICONS = { EDUCATION: BookOpen, SANTE: HeartPulse, AGRO: Sprout, AVEC: PiggyBank, ENVIRONNEMENT: Leaf }

export default async function HomePage() {
  const [s, mapProjects, projects, articles, agg, reportsCount] = await Promise.all([
    getSettings(),
    getMapProjects(),
    prisma.project.findMany({ where: { published: true }, orderBy: { createdAt: "desc" }, take: 3 }),
    prisma.article.findMany({ where: { status: "PUBLISHED", publishedAt: { lte: new Date() } }, orderBy: { publishedAt: "desc" }, take: 3 }),
    prisma.project.aggregate({ where: { published: true }, _count: true, _sum: { beneficiariesReached: true } }),
    prisma.report.count({ where: { visibility: "PUBLIC" } }),
  ])
  const territories = new Set(mapProjects.map((p) => p.territory).filter(Boolean)).size
  const perDomain = Object.fromEntries(DOMAIN_KEYS.map((k) => [k, mapProjects.filter((p) => p.domain === k).length]))

  const stats = [
    { label: "Projets", value: agg._count, Icon: MapPinned },
    { label: "Bénéficiaires atteints", value: agg._sum.beneficiariesReached ?? 0, Icon: Users },
    { label: "Territoires couverts", value: territories, Icon: HandHeart },
    { label: "Rapports publiés", value: reportsCount, Icon: FileText },
  ]

  return (
    <>
      {/* Bandeau principal */}
      <section className="relative overflow-hidden bg-gradient-to-br from-navy-dark via-navy to-[#0a5a8f] text-white">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_20%,rgba(0,158,219,0.35),transparent_45%)]" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 md:py-24 lg:grid-cols-[1.3fr_1fr]">
          <div>
            <p className="mb-4 inline-flex rounded-full bg-white/10 px-3 py-1 text-xs font-semibold tracking-widest text-sky-200 uppercase">
              ONG humanitaire · Bukavu, Sud-Kivu, RDC
            </p>
            <h1 className="text-4xl leading-tight font-bold tracking-tight md:text-6xl">{s.hero_title}</h1>
            <p className="mt-6 max-w-2xl text-lg text-slate-200">{s.hero_text}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg" className="bg-brand hover:bg-brand-dark">
                <Link href="/projets">Voir nos projets sur la carte <ArrowRight /></Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="border-white/40 bg-transparent text-white hover:bg-white hover:text-navy">
                <Link href="/a-propos">Qui sommes-nous</Link>
              </Button>
            </div>
          </div>
          <div className="relative mx-auto hidden w-full max-w-sm lg:block">
            <div className="absolute inset-6 rounded-full bg-brand/30 blur-3xl" />
            <Image src="/img/emblem_blanc.png" alt="Emblème ORESADE" width={420} height={399} priority className="relative w-full drop-shadow-2xl" />
          </div>
        </div>
        <div className="relative border-t border-white/10 bg-white/5">
          <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 py-8 sm:px-6 md:grid-cols-4">
            {stats.map(({ label, value, Icon }) => (
              <div key={label} className="flex items-center gap-3">
                <div className="rounded-lg bg-brand/20 p-2.5"><Icon className="size-6 text-sky-300" /></div>
                <div>
                  <div className="text-2xl font-bold md:text-3xl">{fmtNumber(value)}</div>
                  <div className="text-xs text-slate-300 md:text-sm">{label}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Domaines */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
        <SectionTitle kicker="Nos domaines d'intervention" title="Une approche intégrée, de l'urgence au développement durable">
          Cinq domaines stratégiques interconnectés pour renforcer durablement la résilience des communautés.
        </SectionTitle>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {DOMAIN_KEYS.map((k) => {
            const d = DOMAINS[k]
            const Icon = DOMAIN_ICONS[k]
            return (
              <Link key={k} href={`/projets?domaine=${k}`} className="group rounded-xl border bg-card p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
                <div className="mb-4 inline-flex rounded-lg p-3 text-white" style={{ background: d.color }}><Icon className="size-6" /></div>
                <h3 className="font-semibold text-navy">{d.label}</h3>
                <p className="mt-2 line-clamp-4 text-sm text-muted-foreground">{d.description}</p>
                <p className="mt-3 text-xs font-semibold" style={{ color: d.color }}>{perDomain[k]} projet(s) sur la carte →</p>
              </Link>
            )
          })}
        </div>
      </section>

      {/* Carte */}
      <section className="bg-muted/60 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionTitle kicker="Où nous intervenons" title="Nos projets sur le terrain">
              Cliquez sur un point pour consulter les données du projet : bailleur, budget, bénéficiaires et rapports.
            </SectionTitle>
            <Button asChild variant="outline" className="mb-10"><Link href="/projets">Carte interactive complète <ArrowRight /></Link></Button>
          </div>
          <div className="overflow-hidden rounded-xl border bg-white p-2 shadow-sm">
            <ProjectsMap projects={mapProjects} center={[Number(s.map_center_lat), Number(s.map_center_lng)]} zoom={Number(s.map_zoom)} height={460} />
          </div>
          <div className="mt-4 flex flex-wrap gap-4 text-sm">
            {DOMAIN_KEYS.map((k) => (
              <span key={k} className="flex items-center gap-2"><span className="size-3 rounded-full" style={{ background: DOMAINS[k].color }} />{DOMAINS[k].short}</span>
            ))}
          </div>
        </div>
      </section>

      {/* Projets récents */}
      {projects.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionTitle kicker="Projets" title="Projets récents" />
            <Button asChild variant="ghost" className="mb-10 text-brand-dark"><Link href="/projets">Tous les projets <ArrowRight /></Link></Button>
          </div>
          <div className="grid gap-6 md:grid-cols-3">{projects.map((p) => <ProjectCard key={p.id} p={p} />)}</div>
        </section>
      )}

      {/* Actualités */}
      {articles.length > 0 && (
        <section className="bg-muted/60 py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <SectionTitle kicker="Actualités" title="Dernières nouvelles du terrain" />
              <Button asChild variant="ghost" className="mb-10 text-brand-dark"><Link href="/actualites">Toutes les actualités <ArrowRight /></Link></Button>
            </div>
            <div className="grid gap-6 md:grid-cols-3">{articles.map((a) => <ArticleCard key={a.id} a={a} />)}</div>
          </div>
        </section>
      )}

      {/* Appel à l'action */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
        <div className="relative overflow-hidden rounded-2xl bg-brand px-8 py-12 text-white md:px-14">
          <Image src="/img/emblem_blanc.png" alt="" width={260} height={247} className="absolute -right-8 -bottom-10 w-64 opacity-15" aria-hidden />
          <div className="relative max-w-2xl">
            <h2 className="text-3xl font-bold">Devenez partenaire de l'ORESADE</h2>
            <p className="mt-3 text-lg text-sky-50">{s.donate_text}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button asChild size="lg" className="bg-white text-navy hover:bg-sky-50"><Link href="/contact?sujet=partenariat">Nous contacter</Link></Button>
              <Button asChild size="lg" variant="outline" className="border-white bg-transparent text-white hover:bg-white/10"><Link href="/rapports">Consulter nos rapports</Link></Button>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
