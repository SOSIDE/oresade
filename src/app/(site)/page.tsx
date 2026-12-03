import Link from "next/link"
import { BookOpen, HeartPulse, Leaf, PiggyBank, Sprout } from "lucide-react"
import { ProjectsMap } from "@/components/map"
import { ArticleCard, ProjectCard, SectionTitle } from "@/components/site/blocks"
import { prisma } from "@/lib/prisma"
import { getSettings } from "@/lib/settings"
import { getMapProjects } from "@/lib/queries"
import { DOMAINS, DOMAIN_KEYS } from "@/lib/constants"
import { fmtNumber } from "@/lib/format"
import { cn } from "@/lib/utils"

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
    { value: fmtNumber(agg._sum.beneficiariesReached ?? 0), label: "personnes déjà accompagnées" },
    { value: fmtNumber(agg._count), label: "projets suivis sur la carte" },
    { value: fmtNumber(territories), label: "territoires du Sud-Kivu" },
    reportsCount > 0 ? { value: fmtNumber(reportsCount), label: "rapports publiés en ligne" } : { value: "5", label: "domaines d'intervention" },
  ]

  return (
    <>
      {/* ── Ouverture : le message, puis le terrain lui-même ── */}
      <section className="mx-auto max-w-[1080px] px-5 pt-16 text-center md:pt-24">
        <p className="t-eyebrow text-brand-dark">ORESADE · Bukavu, Sud-Kivu</p>
        <h1 className="t-hero mx-auto mt-3 max-w-[18ch] text-ink">{s.hero_title}</h1>
        <p className="t-lead mx-auto mt-6 max-w-[40rem]">{s.hero_text}</p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-x-7 gap-y-3">
          <Link href="/projets" className="rounded-full bg-brand-dark px-6 py-3 text-[17px] font-medium text-white transition-colors hover:bg-[#005a8b]">
            Voir nos projets
          </Link>
          <Link href="/a-propos" className="link-more text-[17px]">Qui sommes-nous ›</Link>
        </div>
      </section>

      <section className="mx-auto mt-14 max-w-[1240px] px-3 md:mt-16 md:px-5">
        <div className="relative overflow-hidden rounded-[32px] bg-canvas">
          <ProjectsMap projects={mapProjects} center={[Number(s.map_center_lat), Number(s.map_center_lng)]} zoom={Number(s.map_zoom)} height="clamp(380px, 52vw, 560px)" />
          <div className="pointer-events-none absolute inset-x-3 bottom-3 flex flex-wrap gap-x-4 gap-y-1.5 rounded-2xl bg-white/80 px-4 py-3 text-[12px] text-ink shadow-[0_4px_24px_rgba(0,0,0,0.08)] backdrop-blur-xl md:inset-x-auto md:left-4 md:bottom-4 md:w-auto">
            {DOMAIN_KEYS.map((k) => (
              <span key={k} className="flex items-center gap-1.5"><span className="size-2 rounded-full" style={{ background: DOMAINS[k].color }} />{DOMAINS[k].short}</span>
            ))}
          </div>
        </div>
        <p className="t-caption mt-3 text-center">Chaque point est un projet : touchez-le pour voir qui le finance, combien de personnes il touche et ses rapports.</p>
      </section>

      {/* ── Chiffres ── */}
      <section className="mx-auto max-w-[1080px] px-5 py-16 md:py-20">
        <dl className="grid grid-cols-2 gap-y-10 md:grid-cols-4">
          {stats.map(({ value, label }, i) => (
            <div key={label} className={cn("px-2 text-center md:px-6", i > 0 && "md:border-l md:border-hairline")}>
              <dt className="sr-only">{label}</dt>
              <dd className="text-[40px] leading-none font-semibold tracking-[-0.03em] text-ink md:text-[48px]">{value}</dd>
              <dd className="mt-2 text-[15px] text-ink-2">{label}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* ── Domaines : grille « bento » ── */}
      <section className="bg-canvas py-20 md:py-28">
        <div className="mx-auto max-w-[1080px] px-5">
          <SectionTitle kicker="Ce que nous faisons" title="Cinq façons d'aider une famille à tenir debout.">
            L'école, la santé, les champs, l'épargne et la terre : nos équipes travaillent sur ces cinq fronts à la fois, parce qu'ils se tiennent les uns les autres.
          </SectionTitle>
          <div className="grid gap-4 md:grid-cols-6">
            {DOMAIN_KEYS.map((k, i) => {
              const d = DOMAINS[k]
              const Icon = DOMAIN_ICONS[k]
              const big = i < 2
              return (
                <Link
                  key={k}
                  href={`/projets?domaine=${k}`}
                  className={cn(
                    "group flex flex-col rounded-[28px] bg-white p-7 outline-none focus-visible:ring-2 focus-visible:ring-brand md:p-8",
                    big ? "md:col-span-3 md:min-h-[320px]" : "md:col-span-2 md:min-h-[300px]",
                  )}
                >
                  <Icon className="size-8" strokeWidth={1.5} style={{ color: d.color }} aria-hidden />
                  <h3 className={cn("mt-6 text-ink", big ? "text-[28px] leading-[1.12] font-semibold tracking-[-0.024em]" : "t-title")}>{d.label}</h3>
                  <p className="mt-3 text-[15px] leading-[1.5] text-ink-2">{d.description}</p>
                  <div className="mt-auto flex items-end justify-between pt-8">
                    <span className="text-[15px] text-ink-2">
                      <span className="text-[28px] font-semibold tracking-[-0.02em] text-ink">{perDomain[k]}</span> projet{perDomain[k] > 1 ? "s" : ""}
                    </span>
                    <span className="link-more text-[15px] group-hover:underline">Voir sur la carte ›</span>
                  </div>
                </Link>
              )
            })}
          </div>
        </div>
      </section>

      {/* ── Projets ── */}
      {projects.length > 0 && (
        <section className="mx-auto max-w-[1080px] px-5 py-20 md:py-28">
          <div className="flex flex-wrap items-end justify-between gap-x-6">
            <SectionTitle kicker="Sur le terrain" title="Ce qui avance en ce moment." />
            <Link href="/projets" className="link-more mb-10 text-[17px] md:mb-14">Tous les projets ›</Link>
          </div>
          <div className="grid gap-5 md:grid-cols-3">{projects.map((p) => <ProjectCard key={p.id} p={p} />)}</div>
        </section>
      )}

      {/* ── Mission ── */}
      <section className="bg-ink py-24 text-white md:py-32">
        <div className="mx-auto max-w-[880px] px-5 text-center">
          <p className="t-eyebrow text-[#7cc8ef]">Notre mission</p>
          <p className="mt-6 text-[28px] leading-[1.25] font-semibold tracking-[-0.022em] md:text-[40px] md:leading-[1.18]">
            Placer l'enfant, la femme et la famille au centre de chaque décision, de l'urgence jusqu'au jour où l'on n'a plus besoin de nous.
          </p>
          <Link href="/a-propos" className="mt-8 inline-block text-[17px] text-[#7cc8ef] hover:underline">Lire notre vision et nos valeurs ›</Link>
        </div>
      </section>

      {/* ── Actualités ── */}
      {articles.length > 0 && (
        <section className="bg-canvas py-20 md:py-28">
          <div className="mx-auto max-w-[1080px] px-5">
            <div className="flex flex-wrap items-end justify-between gap-x-6">
              <SectionTitle kicker="Actualités" title="Nouvelles de nos équipes." />
              <Link href="/actualites" className="link-more mb-10 text-[17px] md:mb-14">Toutes les actualités ›</Link>
            </div>
            <div className="grid gap-5 md:grid-cols-3">{articles.map((a) => <ArticleCard key={a.id} a={a} tone="white" />)}</div>
          </div>
        </section>
      )}

      {/* ── Partenariat ── */}
      <section className="mx-auto max-w-[1080px] px-5 py-24 text-center md:py-32">
        <h2 className="t-headline mx-auto max-w-[18ch] text-ink">Travaillons ensemble.</h2>
        <p className="t-lead mx-auto mt-5 max-w-[38rem]">{s.donate_text}</p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-x-7 gap-y-3">
          <Link href="/contact?sujet=partenariat" className="rounded-full bg-brand-dark px-6 py-3 text-[17px] font-medium text-white transition-colors hover:bg-[#005a8b]">
            Écrire à l'équipe
          </Link>
          <Link href="/rapports" className="link-more text-[17px]">Consulter nos rapports ›</Link>
        </div>
      </section>
    </>
  )
}
