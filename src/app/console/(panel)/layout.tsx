import type { Metadata } from "next"
import { Suspense } from "react"
import { requireUser } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { ConsoleSidebar } from "@/components/console/sidebar"
import { FlashFromQuery } from "@/components/console/ui"

export const metadata: Metadata = { title: { default: "Console", template: "%s | Console ORESADE" }, robots: { index: false } }
export const dynamic = "force-dynamic"

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser()
  const unread = await prisma.message.count({ where: { isRead: false } })
  return (
    <div className="min-h-screen bg-canvas">
      <ConsoleSidebar user={user} unread={unread} />
      <div className="lg:pl-[248px]">
        <main className="mx-auto max-w-6xl p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
      <Suspense><FlashFromQuery /></Suspense>
    </div>
  )
}
