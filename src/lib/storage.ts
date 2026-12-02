import "server-only"
import path from "node:path"
import { promises as fs } from "node:fs"
import { del } from "@vercel/blob"

/**
 * Stockage des fichiers :
 *  - Production (Vercel) : Vercel Blob, activé dès que BLOB_READ_WRITE_TOKEN est défini.
 *  - Développement local : images dans public/uploads/images, rapports dans storage/reports
 *    (dossier non public, servi uniquement via /api/rapports/[id]).
 */
export const isBlobMode = () => Boolean(process.env.BLOB_READ_WRITE_TOKEN)

export const LOCAL_REPORTS_DIR = path.join(process.cwd(), "storage", "reports")
export const LOCAL_IMAGES_DIR = path.join(process.cwd(), "public", "uploads", "images")

/** Chemin disque d'un rapport local (« local:reports/xxx.pdf »), protégé contre la traversée de dossier. */
export function localReportPath(url: string) {
  const name = path.basename(url.replace(/^local:reports\//, ""))
  return path.join(LOCAL_REPORTS_DIR, name)
}

export async function deleteStoredFile(url?: string | null) {
  if (!url) return
  try {
    if (url.startsWith("local:reports/")) {
      await fs.unlink(localReportPath(url))
    } else if (url.startsWith("/uploads/images/")) {
      await fs.unlink(path.join(LOCAL_IMAGES_DIR, path.basename(url)))
    } else if (/^https:\/\/[^/]+\.blob\.vercel-storage\.com\//.test(url) && isBlobMode()) {
      await del(url)
    }
  } catch (err) {
    console.warn("Suppression du fichier impossible :", url, err)
  }
}

/** Vrai si l'URL d'image provient de notre propre envoi (local ou Vercel Blob). */
export function isOurImage(url?: string | null) {
  if (!url) return true
  return /^\/uploads\/images\/[\w.-]+$/.test(url) || /^https:\/\/[^/]+\.public\.blob\.vercel-storage\.com\/images\//.test(url)
}
