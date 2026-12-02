import { NextResponse, type NextRequest } from "next/server"
import { SESSION_COOKIE, verifySession } from "@/lib/session"

// Protège toute la console sauf les pages de connexion et d'installation.
export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl
  if (pathname.startsWith("/console/login") || pathname.startsWith("/console/setup")) {
    return NextResponse.next()
  }
  const session = await verifySession(req.cookies.get(SESSION_COOKIE)?.value)
  if (!session) {
    const url = req.nextUrl.clone()
    url.pathname = "/console/login"
    url.search = ""
    return NextResponse.redirect(url)
  }
  return NextResponse.next()
}

export const config = { matcher: ["/console/:path*"] }
