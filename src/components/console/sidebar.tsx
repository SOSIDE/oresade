"use client"

import Image from "next/image"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { ArrowUpRight, FileText, FolderKanban, LayoutGrid, LogOut, Mail, Menu, Newspaper, Settings, Users } from "lucide-react"
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { cn } from "@/lib/utils"
import { logout } from "@/app/console/login/actions"

type Props = { user: { name: string; role: "ADMIN" | "EDITOR" }; unread: number }

function Nav({ user, unread }: Props) {
  const pathname = usePathname()
  const groups = [
    {
      title: "Contenu",
      items: [
        { href: "/console", label: "Vue d'ensemble", Icon: LayoutGrid, exact: true },
        { href: "/console/articles", label: "Articles", Icon: Newspaper },
        { href: "/console/projets", label: "Projets", Icon: FolderKanban },
        { href: "/console/rapports", label: "Rapports", Icon: FileText },
        { href: "/console/messages", label: "Messages", Icon: Mail, badge: unread },
      ],
    },
    {
      title: "Réglages",
      items: [
        { href: "/console/parametres", label: "Site", Icon: Settings },
        ...(user.role === "ADMIN" ? [{ href: "/console/utilisateurs", label: "Utilisateurs", Icon: Users }] : []),
      ],
    },
  ]
  return (
    <div className="flex h-full flex-col bg-sidebar text-sidebar-foreground">
      <div className="flex items-center gap-2.5 px-5 pt-6 pb-5">
        <Image src="/img/emblem.png" alt="" width={32} height={30} className="h-8 w-auto" />
        <div className="leading-tight">
          <p className="text-[15px] font-semibold tracking-[-0.016em] text-ink">ORESADE</p>
          <p className="text-[12px] text-ink-2">Espace équipe</p>
        </div>
      </div>
      <nav className="flex-1 space-y-6 overflow-y-auto px-3" aria-label="Console">
        {groups.map((g) => (
          <div key={g.title}>
            <p className="mb-1 px-3 text-[11px] font-semibold text-ink-3">{g.title}</p>
            <ul className="space-y-0.5">
              {g.items.map(({ href, label, Icon, ...rest }) => {
                const exact = "exact" in rest && rest.exact
                const badge = "badge" in rest ? rest.badge : 0
                const active = exact ? pathname === href : pathname.startsWith(href)
                return (
                  <li key={href}>
                    <Link
                      href={href}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "flex items-center gap-2.5 rounded-lg px-3 py-[7px] text-[14px] transition-colors",
                        active ? "bg-sidebar-primary text-white" : "text-ink hover:bg-sidebar-accent",
                      )}
                    >
                      <Icon className={cn("size-[17px]", active ? "text-white" : "text-brand-dark")} strokeWidth={1.75} />
                      {label}
                      {!!badge && (
                        <span className={cn("ml-auto min-w-5 rounded-full px-1.5 text-center text-[11px] leading-5 font-semibold", active ? "bg-white/25 text-white" : "bg-[#ff3b30] text-white")}>{badge}</span>
                      )}
                    </Link>
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
      </nav>
      <div className="space-y-1 border-t border-sidebar-border p-3">
        <Link href="/" target="_blank" className="flex items-center gap-2.5 rounded-lg px-3 py-[7px] text-[14px] text-ink hover:bg-sidebar-accent">
          <ArrowUpRight className="size-[17px] text-brand-dark" strokeWidth={1.75} />Voir le site
        </Link>
        <div className="flex items-center gap-2.5 rounded-lg px-3 py-2">
          <div className="flex size-7 items-center justify-center rounded-full bg-[#d2d2d7] text-[12px] font-semibold text-ink">{user.name.charAt(0).toUpperCase()}</div>
          <div className="min-w-0 flex-1 leading-tight">
            <p className="truncate text-[13px] font-medium text-ink">{user.name}</p>
            <p className="text-[11px] text-ink-2">{user.role === "ADMIN" ? "Administrateur" : "Éditeur"}</p>
          </div>
          <form action={logout}>
            <button type="submit" className="rounded-md p-1.5 text-ink-2 hover:bg-sidebar-accent hover:text-ink" aria-label="Se déconnecter" title="Se déconnecter">
              <LogOut className="size-4" strokeWidth={1.75} />
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}

export function ConsoleSidebar(props: Props) {
  return (
    <>
      <aside className="fixed inset-y-0 left-0 hidden w-[248px] border-r border-sidebar-border lg:block"><Nav {...props} /></aside>
      <div className="sticky top-0 z-30 flex items-center justify-between border-b border-black/[0.06] bg-white/80 px-4 py-2.5 backdrop-blur-xl lg:hidden">
        <div className="flex items-center gap-2">
          <Image src="/img/emblem.png" alt="" width={28} height={27} className="h-7 w-auto" />
          <span className="text-[15px] font-semibold text-ink">Espace équipe</span>
        </div>
        <Sheet>
          <SheetTrigger className="rounded-full p-2 text-ink" aria-label="Ouvrir le menu"><Menu className="size-5" strokeWidth={1.75} /></SheetTrigger>
          <SheetContent side="left" className="w-[260px] border-0 p-0">
            <SheetTitle className="sr-only">Menu de la console</SheetTitle>
            <Nav {...props} />
          </SheetContent>
        </Sheet>
      </div>
    </>
  )
}
