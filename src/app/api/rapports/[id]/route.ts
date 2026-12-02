import { NextResponse } from "next/server"
import { promises as fs } from "node:fs"
import { prisma } from "@/lib/prisma"
import { getCurrentUser } from "@/lib/auth"
import { localReportPath } from "@/lib/storage"

// Téléchargement d'un rapport : compte les téléchargements et protège les rapports privés.
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const report = await prisma.report.findUnique({ where: { id } })
  if (!report) return NextResponse.json({ error: "Rapport introuvable" }, { status: 404 })

  if (report.visibility === "PRIVE") {
    const user = await getCurrentUser()
    if (!user) return NextResponse.json({ error: "Accès réservé" }, { status: 403 })
  }

  await prisma.report.update({ where: { id }, data: { downloads: { increment: 1 } } })

  const disposition = `attachment; filename*=UTF-8''${encodeURIComponent(report.originalName)}`
  const type = report.mime || "application/octet-stream"

  // Fichier local (développement)
  if (report.fileUrl.startsWith("local:")) {
    try {
      const data = await fs.readFile(localReportPath(report.fileUrl))
      return new NextResponse(new Uint8Array(data), { headers: { "Content-Type": type, "Content-Disposition": disposition } })
    } catch {
      return NextResponse.json({ error: "Fichier manquant sur le serveur" }, { status: 404 })
    }
  }

  // Rapport public : redirection vers Vercel Blob (CDN)
  if (report.visibility === "PUBLIC") return NextResponse.redirect(report.fileUrl)

  // Rapport privé : relais par le serveur pour ne jamais exposer l'adresse du fichier
  const upstream = await fetch(report.fileUrl)
  if (!upstream.ok || !upstream.body) return NextResponse.json({ error: "Fichier indisponible" }, { status: 502 })
  return new NextResponse(upstream.body, {
    headers: { "Content-Type": type, "Content-Disposition": disposition, "Cache-Control": "private, no-store" },
  })
}
