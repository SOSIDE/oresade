import Link from "next/link"
import { FileText, FolderKanban, Mail, Newspaper, Plus, Upload, Users } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { PageHeader } from "@/components/console/page-header"
import { DeleteButton } from "@/components/console/delete-button"
import { ProjectsMap } from "@/components/map"
import { prisma } from "@/lib/prisma"
import { requireUser } from "@/lib/auth"
import { getMapProjects } from "@/lib/queries"
import { DOMAINS, DOMAIN_KEYS, REPORT_CATEGORY } from "@/lib/constants"
import { fmtDate, fmtNumber } from "@/lib/format"
import { deleteDemoData } from "./actions"

export default async function DashboardPage() {
  const user = await requireUser()
  const [articles, drafts, projects, reports, unread, agg, byDomain, lastMessages, lastReports, demo, mapProjects] = await Promise.all([
    prisma.article.count({ where: { status: "PUBLISHED" } }),
    prisma.article.count({ where: { status: "DRAFT" } }),
    prisma.project.count(),
    prisma.report.count(),
    prisma.message.count({ where: { isRead: false } }),
    prisma.project.aggregate({ _sum: { beneficiariesReached: true, budget: true } }),
    prisma.project.groupBy({ by: ["domain"], _count: true }),
    prisma.message.findMany({ orderBy: { createdAt: "desc" }, take: 5 }),
    prisma.report.findMany({ orderBy: { createdAt: "desc" }, take: 5 }),
    Promise.all([prisma.project.count({ where: { isDemo: true } }), prisma.article.count({ where: { isDemo: true } })]),
    getMapProjects(),
  ])
  const max = Math.max(1, ...byDomain.map((d) => d._count))
  const demoCount = demo[0] + demo[1]

  const cards = [
    { label: "Articles publiés", value: articles, sub: `${drafts} brouillon(s)`, Icon: Newspaper, href: "/console/articles" },
    { label: "Projets", value: projects, sub: `${fmtNumber(agg._sum.beneficiariesReached ?? 0)} bénéficiaires`, Icon: FolderKanban, href: "/console/projets" },
    { label: "Rapports", value: reports, sub: "documents en ligne", Icon: FileText, href: "/console/rapports" },
    { label: "Messages non lus", value: unread, sub: "formulaire de contact", Icon: Mail, href: "/console/messages" },
  ]

  return (
    <>
      <PageHeader title={`Bonjour, ${user.name.split(" ")[0]}`} description="Vue d'ensemble du site de l'ORESADE.">
        <Button asChild variant="outline"><Link href="/console/articles/nouveau"><Plus /> Article</Link></Button>
        <Button asChild variant="outline"><Link href="/console/projets/nouveau"><Plus /> Projet</Link></Button>
        <Button asChild className="bg-brand hover:bg-brand-dark"><Link href="/console/rapports/nouveau"><Upload /> Envoyer un rapport</Link></Button>
      </PageHeader>

      {demoCount > 0 && (
        <div className="mb-6 flex flex-wrap items-center gap-3 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
          <span className="flex-1"><strong>Données de démonstration :</strong> {demo[0]} projet(s) et {demo[1]} article(s) d'exemple sont en ligne. Supprimez-les avant le lancement officiel.</span>
          <DeleteButton action={deleteDemoData} iconOnly={false} label="Supprimer les données de démo" description="Les projets et articles marqués comme démonstration seront supprimés (les rapports liés seront conservés sans projet)." />
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map(({ label, value, sub, Icon, href }) => (
          <Link key={label} href={href} className="rounded-xl border bg-card p-5 shadow-sm transition hover:shadow-md">
            <div className="flex items-center justify-between text-sm text-muted-foreground">{label}<Icon className="size-4 text-brand" /></div>
            <div className="mt-2 text-3xl font-bold text-navy">{fmtNumber(value)}</div>
            <div className="text-xs text-muted-foreground">{sub}</div>
          </Link>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="rounded-xl border bg-card p-4 shadow-sm">
          <h2 className="mb-3 font-semibold text-navy">Carte des projets publiés</h2>
          <ProjectsMap projects={mapProjects} center={[-2.85, 28.75]} zoom={8} height={320} />
        </div>
        <div className="rounded-xl border bg-card p-5 shadow-sm">
          <h2 className="mb-4 font-semibold text-navy">Projets par domaine</h2>
          <div className="space-y-3">
            {DOMAIN_KEYS.map((k) => {
              const n = byDomain.find((d) => d.domain === k)?._count ?? 0
              return (
                <div key={k}>
                  <div className="mb-1 flex justify-between text-sm"><span>{DOMAINS[k].short}</span><span className="font-semibold">{n}</span></div>
                  <div className="h-2 rounded bg-muted"><div className="h-2 rounded" style={{ width: `${(n / max) * 100}%`, background: DOMAINS[k].color }} /></div>
                </div>
              )
            })}
          </div>
          <div className="mt-6 grid grid-cols-2 gap-3 border-t pt-4 text-sm">
            <div><div className="text-muted-foreground">Bénéficiaires atteints</div><div className="text-lg font-bold text-navy">{fmtNumber(agg._sum.beneficiariesReached ?? 0)}</div></div>
            <div><div className="text-muted-foreground">Budget total</div><div className="text-lg font-bold text-navy">{fmtNumber(agg._sum.budget ?? 0)} $</div></div>
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border bg-card p-5 shadow-sm">
          <div className="mb-3 flex items-center justify-between"><h2 className="font-semibold text-navy">Derniers messages</h2><Link href="/console/messages" className="text-sm text-brand-dark">Tout voir</Link></div>
          {lastMessages.length === 0 ? <p className="text-sm text-muted-foreground">Aucun message.</p> : (
            <ul className="divide-y text-sm">
              {lastMessages.map((m) => (
                <li key={m.id} className="flex items-center gap-3 py-2.5">
                  <Users className="size-4 shrink-0 text-muted-foreground" />
                  <div className="min-w-0 flex-1"><div className="truncate font-medium">{m.name} — {m.subject || "(sans objet)"}</div><div className="text-xs text-muted-foreground">{fmtDate(m.createdAt)}</div></div>
                  {!m.isRead && <Badge className="bg-[#d93f57]">Nouveau</Badge>}
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="rounded-xl border bg-card p-5 shadow-sm">
          <div className="mb-3 flex items-center justify-between"><h2 className="font-semibold text-navy">Derniers rapports</h2><Link href="/console/rapports" className="text-sm text-brand-dark">Tout voir</Link></div>
          {lastReports.length === 0 ? <p className="text-sm text-muted-foreground">Aucun rapport envoyé.</p> : (
            <ul className="divide-y text-sm">
              {lastReports.map((r) => (
                <li key={r.id} className="flex items-center gap-3 py-2.5">
                  <FileText className="size-4 shrink-0 text-brand" />
                  <div className="min-w-0 flex-1"><div className="truncate font-medium">{r.title}</div><div className="text-xs text-muted-foreground">{REPORT_CATEGORY[r.category]} · {fmtDate(r.createdAt)}</div></div>
                  <Badge variant={r.visibility === "PUBLIC" ? "secondary" : "outline"}>{r.visibility === "PUBLIC" ? "Public" : "Privé"}</Badge>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </>
  )
}
