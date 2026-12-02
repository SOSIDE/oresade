import { NextResponse } from "next/server"
import { getMapProjects } from "@/lib/queries"

// API publique (JSON) des projets géolocalisés — réutilisable par des partenaires.
export const revalidate = 300

export async function GET() {
  return NextResponse.json(await getMapProjects())
}
