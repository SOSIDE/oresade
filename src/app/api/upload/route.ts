import { NextResponse } from "next/server"
import path from "node:path"
import crypto from "node:crypto"
import { promises as fs } from "node:fs"
import { handleUpload, type HandleUploadBody } from "@vercel/blob/client"
import { getCurrentUser } from "@/lib/auth"
import { isBlobMode, LOCAL_IMAGES_DIR, LOCAL_REPORTS_DIR } from "@/lib/storage"
import { IMAGE_EXTENSIONS, MAX_IMAGE_MB, MAX_REPORT_MB, REPORT_EXTENSIONS } from "@/lib/constants"

const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"]
const REPORT_TYPES = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "application/vnd.ms-powerpoint",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  "application/vnd.oasis.opendocument.text",
  "application/vnd.oasis.opendocument.spreadsheet",
  "text/csv",
  "application/zip",
  "application/x-zip-compressed",
  "application/octet-stream",
]

type Kind = "image" | "report"

function checkName(kind: Kind, name: string) {
  const ext = path.extname(name).slice(1).toLowerCase()
  const allowed = kind === "image" ? IMAGE_EXTENSIONS : REPORT_EXTENSIONS
  if (!allowed.includes(ext)) throw new Error(`Extension non autorisée (.${ext}). Autorisées : ${allowed.join(", ")}`)
  return ext
}

// Signatures binaires minimales des images (évite un faux .jpg contenant autre chose)
function looksLikeImage(buf: Buffer) {
  const jpg = buf[0] === 0xff && buf[1] === 0xd8
  const png = buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))
  const webp = buf.subarray(0, 4).toString() === "RIFF" && buf.subarray(8, 12).toString() === "WEBP"
  return jpg || png || webp
}

export async function POST(request: Request) {
  const user = await getCurrentUser()
  const contentType = request.headers.get("content-type") || ""

  // --- Mode local (développement) : envoi multipart direct
  if (contentType.includes("multipart/form-data")) {
    if (!user) return NextResponse.json({ error: "Non autorisé" }, { status: 401 })
    if (isBlobMode()) return NextResponse.json({ error: "Utilisez l'envoi Vercel Blob" }, { status: 400 })
    try {
      const form = await request.formData()
      const kind = (form.get("kind") === "image" ? "image" : "report") as Kind
      const file = form.get("file")
      if (!(file instanceof File)) throw new Error("Aucun fichier reçu")
      const ext = checkName(kind, file.name)
      const maxMb = kind === "image" ? MAX_IMAGE_MB : MAX_REPORT_MB
      if (file.size > maxMb * 1024 * 1024) throw new Error(`Fichier trop volumineux (max ${maxMb} Mo)`)
      const buf = Buffer.from(await file.arrayBuffer())
      if (kind === "image" && !looksLikeImage(buf)) throw new Error("Le fichier n'est pas une image valide")
      const name = `${Date.now()}-${crypto.randomBytes(8).toString("hex")}.${ext}`
      const dir = kind === "image" ? LOCAL_IMAGES_DIR : LOCAL_REPORTS_DIR
      await fs.mkdir(dir, { recursive: true })
      await fs.writeFile(path.join(dir, name), buf)
      const url = kind === "image" ? `/uploads/images/${name}` : `local:reports/${name}`
      return NextResponse.json({ url, originalName: file.name, size: file.size, mime: file.type || null })
    } catch (e) {
      return NextResponse.json({ error: (e as Error).message }, { status: 400 })
    }
  }

  // --- Mode Vercel Blob : échange de jeton pour l'envoi direct depuis le navigateur
  try {
    const body = (await request.json()) as HandleUploadBody
    const result = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async (pathname, clientPayload) => {
        if (!user) throw new Error("Non autorisé")
        const kind = (clientPayload === "image" ? "image" : "report") as Kind
        checkName(kind, pathname)
        const maxMb = kind === "image" ? MAX_IMAGE_MB : MAX_REPORT_MB
        return {
          allowedContentTypes: kind === "image" ? IMAGE_TYPES : REPORT_TYPES,
          maximumSizeInBytes: maxMb * 1024 * 1024,
          addRandomSuffix: true,
        }
      },
      onUploadCompleted: async () => {
        // L'enregistrement en base est fait par l'action du formulaire après l'envoi.
      },
    })
    return NextResponse.json(result)
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 400 })
  }
}
