import type { Metadata } from "next"
import Link from "next/link"
import { ExternalLink, MapPinOff, Pencil, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { PageHeader } from "@/components/console/page-header"
import { DeleteButton } from "@/components/console/delete-button"
import { prisma } from "@/lib/prisma"
import { DOMAINS, PROJECT_STATUS } from "@/lib/constants"
import { fmtMoney, fmtNumber } from "@/lib/format"
import { deleteProject } from "./actions"

export const metadata: Metadata = { title: "Projets" }

export default async function ProjetsAdminPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams
  const projects = await prisma.project.findMany({
    where: q ? { OR: [{ title: { contains: q, mode: "insensitive" } }, { donor: { contains: q, mode: "insensitive" } }, { territory: { contains: q, mode: "insensitive" } }] } : undefined,
    orderBy: { updatedAt: "desc" },
    include: { _count: { select: { reports: true } } },
  })
  return (
    <>
      <PageHeader title="Projets" description="Projets affichés sur la carte et dans la liste publique.">
        <Button asChild className="rounded-full bg-brand-dark hover:bg-[#005a8b]"><Link href="/console/projets/nouveau"><Plus /> Nouveau projet</Link></Button>
      </PageHeader>
      <form className="mb-4 max-w-sm"><Input name="q" defaultValue={q} placeholder="Titre, bailleur, territoire…" /></form>
      <div className="overflow-hidden rounded-2xl bg-white">
        <Table>
          <TableHeader>
            <TableRow><TableHead>Projet</TableHead><TableHead>Domaine</TableHead><TableHead>Statut</TableHead><TableHead className="text-right">Budget</TableHead><TableHead className="text-right">Bénéf. atteints</TableHead><TableHead className="text-center">Rapports</TableHead><TableHead className="w-32 text-right">Actions</TableHead></TableRow>
          </TableHeader>
          <TableBody>
            {projects.length === 0 && <TableRow><TableCell colSpan={7} className="py-10 text-center text-muted-foreground">Aucun projet.</TableCell></TableRow>}
            {projects.map((p) => (
              <TableRow key={p.id}>
                <TableCell className="max-w-xs">
                  <Link href={`/console/projets/${p.id}`} className="font-medium text-ink hover:underline">{p.title}</Link>
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    {p.lat == null && <MapPinOff className="size-3 text-amber-600" aria-label="Non localisé" />}
                    {[p.locationName, p.territory].filter(Boolean).join(", ") || "Non localisé"}
                    {!p.published && " · masqué"}{p.isDemo && " · démo"}
                  </div>
                </TableCell>
                <TableCell><span className="flex items-center gap-2 text-sm"><span className="size-2.5 rounded-full" style={{ background: DOMAINS[p.domain].color }} />{DOMAINS[p.domain].short}</span></TableCell>
                <TableCell><Badge variant={p.status === "EN_COURS" ? "default" : "secondary"}>{PROJECT_STATUS[p.status]}</Badge></TableCell>
                <TableCell className="text-right text-sm">{fmtMoney(p.budget, p.currency)}</TableCell>
                <TableCell className="text-right text-sm">{fmtNumber(p.beneficiariesReached)}</TableCell>
                <TableCell className="text-center text-sm">{p._count.reports}</TableCell>
                <TableCell className="text-right">
                  {p.published && <Button asChild variant="ghost" size="icon" aria-label="Voir"><Link href={`/projets/${p.slug}`} target="_blank"><ExternalLink /></Link></Button>}
                  <Button asChild variant="ghost" size="icon" aria-label="Modifier"><Link href={`/console/projets/${p.id}`}><Pencil /></Link></Button>
                  <DeleteButton action={deleteProject.bind(null, p.id)} description={`Le projet « ${p.title} » sera supprimé. Ses rapports seront conservés mais détachés du projet.`} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </>
  )
}
