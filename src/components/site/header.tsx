"use client"

import Image from "next/image"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Menu } from "lucide-react"
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { cn } from "@/lib/utils"
import { NAV } from "@/lib/nav"

export function SiteHeader() {
  const pathname = usePathname()
  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href))
  return (
    <header className="sticky top-0 z-40 border-b border-black/[0.06] bg-white/80 backdrop-blur-xl backdrop-saturate-150">
      <div className="mx-auto flex h-[52px] max-w-[1080px] items-center justify-between gap-6 px-5">
        <Link href="/" className="shrink-0" aria-label="ORESADE – Accueil">
          <Image src="/img/logo_horizontal.png" alt="ORESADE" width={150} height={35} priority className="h-[30px] w-auto" />
        </Link>
        <nav className="hidden items-center gap-7 lg:flex" aria-label="Navigation principale">
          {NAV.slice(1).map((n) => (
            <Link
              key={n.href}
              href={n.href}
              aria-current={isActive(n.href) ? "page" : undefined}
              className={cn("text-[13px] tracking-[-0.01em] text-ink/75 transition-colors hover:text-ink", isActive(n.href) && "text-ink")}
            >
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          <Link href="/contact?sujet=partenariat" className="hidden rounded-full bg-ink px-3.5 py-1.5 text-[12px] font-medium text-white transition-colors hover:bg-ink/85 sm:inline-block">
            Nous soutenir
          </Link>
          <Sheet>
            <SheetTrigger className="-mr-2 rounded-full p-2 text-ink lg:hidden" aria-label="Ouvrir le menu">
              <Menu className="size-5" strokeWidth={1.75} />
            </SheetTrigger>
            <SheetContent side="top" className="border-0 px-8 pt-14 pb-10">
              <SheetTitle className="sr-only">Menu</SheetTitle>
              <nav className="flex flex-col gap-1" aria-label="Navigation mobile">
                {NAV.map((n) => (
                  <SheetClose asChild key={n.href}>
                    <Link href={n.href} className={cn("py-1.5 text-[28px] font-semibold tracking-[-0.025em]", isActive(n.href) ? "text-ink" : "text-ink/70")}>
                      {n.label}
                    </Link>
                  </SheetClose>
                ))}
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  )
}
