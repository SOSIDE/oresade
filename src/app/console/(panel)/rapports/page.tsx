import type { Metadata } from "next"
import Link from "next/link"
import { Download, Lock, Pencil, Upload } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { PageHeader } from "@/components/console/page-header"
import { DeleteButton } from "@/components/console/delete-button"
import { prisma } from "@/lib/prisma"
import { REPORT_CATEGORY } from "@/lib/constants"
import { fileExt, fmtDate, fmtNumber, fmtSize } from "@/lib/format"
import { deleteReport } from "./actions"

export const metadata: Metadata = { title: "Rapports" }

export default async function RapportsAdminPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams
  const reports = await prisma.report.findMany({
    where: q ? { OR: [{ title: { contains: q, mode: "insensitive" } }, { originalName: { contains: q, mode: "insensitive" } }] } : undefined,
    orderBy: { createdAt: "desc" },
    include: { project: { select: { title: true } }, uploadedBy: { select: { name: true } } },
  })
  return (
    <>
      <PageHeader title="Rapports" description="Rapports et documents téléchargeables. Les rapports privés ne sont visibles que dans la console.">
        <Button asChild className="rounded-full bg-brand-dark hover:bg-[#005a8b]"><Link href="/console/rapports/nouveau"><Upload /> Envoyer un rapport</Link></Button>
      </PageHeader>
      <form className="mb-4 max-w-sm"><Input name="q" defaultValue={q} placeholder="Rechercher un rapport…" /></form>
      <div className="overflow-hidden rounded-2xl bg-white">
        <Table>
          <TableHeader>
            <TableRow><TableHead>Rapport</TableHead><TableHead>Catégorie</TableHead><TableHead>Projet</TableHead><TableHead>Fichier</TableHead><TableHead className="text-center">Téléch.</TableHead><TableHead className="w-32 text-right">Actions</TableHead></TableRow>
          </TableHeader>
          <TableBody>
            {reports.length === 0 && <TableRow><TableCell colSpan={6} className="py-10 text-center text-muted-foreground">Aucun rapport. Cliquez sur « Envoyer un rapport ».</TableCell></TableRow>}
            {reports.map((r) => (
              <TableRow key={r.id}>
                <TableCell className="max-w-xs">
                  <div className="flex items-center gap-1.5 font-medium text-ink">{r.visibility === "PRIVE" && <Lock className="size-3.5 text-amber-600" aria-label="Privé" />}{r.title}</div>
                  <div className="text-xs text-muted-foreground">{r.year ?? "—"} · envoyé le {fmtDate(r.createdAt)}{r.uploadedBy && ` par ${r.uploadedBy.name}`}</div>
                </TableCell>
                <TableCell><Badge variant="secondary">{REPORT_CATEGORY[r.category]}</Badge></TableCell>
                <TableCell className="max-w-48 truncate text-sm">{r.project?.title ?? "—"}</TableCell>
                <TableCell className="text-xs text-muted-foreground">{fileExt(r.originalName)} · {fmtSize(r.size)}</TableCell>
                <TableCell className="text-center text-sm">{fmtNumber(r.downloads)}</TableCell>
                <TableCell className="text-right">
                  <Button asChild variant="ghost" size="icon" aria-label="Télécharger"><a href={`/api/rapports/${r.id}`}><Download /></a></Button>
                  <Button asChild variant="ghost" size="icon" aria-label="Modifier"><Link href={`/console/rapports/${r.id}`}><Pencil /></Link></Button>
                  <DeleteButton action={deleteReport.bind(null, r.id)} description={`Le rapport « ${r.title} » et son fichier seront définitivement supprimés.`} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </>
  )
}
