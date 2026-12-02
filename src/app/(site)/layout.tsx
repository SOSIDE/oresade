import { SiteHeader } from "@/components/site/header"
import { SiteFooter } from "@/components/site/footer"
import { getSettings } from "@/lib/settings"

export const revalidate = 60

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const s = await getSettings()
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">{children}</main>
      <SiteFooter s={s} />
    </div>
  )
}
