"use client"

import Image from "next/image"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { ExternalLink, FileText, FolderKanban, LayoutDashboard, LogOut, Mail, Menu, Newspaper, Settings, Users } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { cn } from "@/lib/utils"
import { logout } from "@/app/console/login/actions"

type Props = { user: { name: string; role: "ADMIN" | "EDITOR" }; unread: number }

function Nav({ user, unread }: Props) {
  const pathname = usePathname()
  const items = [
    { href: "/console", label: "Tableau de bord", Icon: LayoutDashboard, exact: true },
    { href: "/console/articles", label: "Articles", Icon: Newspaper },
    { href: "/console/projets", label: "Projets & carte", Icon: FolderKanban },
    { href: "/console/rapports", label: "Rapports", Icon: FileText },
    { href: "/console/messages", label: "Messages", Icon: Mail, badge: unread },
    { href: "/console/parametres", label: "Paramètres du site", Icon: Settings },
    ...(user.role === "ADMIN" ? [{ href: "/console/utilisateurs", label: "Utilisateurs", Icon: Users }] : []),
  ]
  return (
    <div className="flex h-full flex-col bg-sidebar text-sidebar-foreground">
      <div className="border-b border-sidebar-border px-5 py-5">
        <Image src="/img/logo_horizontal_blanc.png" alt="ORESADE" width={180} height={42} className="h-9 w-auto" />
        <p className="mt-2 text-[11px] tracking-widest text-sky-300/80 uppercase">Console d'administration</p>
      </div>
      <nav className="flex-1 space-y-1 p-3">
        {items.map(({ href, label, Icon, exact, badge }) => {
          const active = exact ? pathname === href : pathname.startsWith(href)
          return (
            <Link key={href} href={href} className={cn("flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition hover:bg-sidebar-accent", active && "bg-sidebar-primary text-white hover:bg-sidebar-primary")}>
              <Icon className="size-4" />{label}
              {!!badge && <span className="ml-auto rounded-full bg-[#d93f57] px-2 text-xs text-white">{badge}</span>}
            </Link>
          )
        })}
      </nav>
      <div className="space-y-2 border-t border-sidebar-border p-3">
        <Link href="/" target="_blank" className="flex items-center gap-3 rounded-md px-3 py-2 text-sm hover:bg-sidebar-accent"><ExternalLink className="size-4" />Voir le site public</Link>
        <div className="flex items-center gap-3 rounded-md bg-sidebar-accent px-3 py-2">
          <div className="flex size-8 items-center justify-center rounded-full bg-brand text-sm font-bold text-white">{user.name.charAt(0).toUpperCase()}</div>
          <div className="min-w-0 flex-1">
            <div className="truncate text-sm font-medium text-white">{user.name}</div>
            <div className="text-[11px] text-sky-200/70">{user.role === "ADMIN" ? "Administrateur" : "Éditeur"}</div>
          </div>
          <form action={logout}>
            <Button type="submit" size="icon" variant="ghost" className="size-8 text-sky-100 hover:bg-white/10 hover:text-white" aria-label="Se déconnecter" title="Se déconnecter"><LogOut className="size-4" /></Button>
          </form>
        </div>
      </div>
    </div>
  )
}

export function ConsoleSidebar(props: Props) {
  return (
    <>
      <aside className="fixed inset-y-0 left-0 hidden w-64 lg:block"><Nav {...props} /></aside>
      <div className="sticky top-0 z-30 flex items-center justify-between border-b bg-white px-4 py-3 lg:hidden">
        <Image src="/img/logo_horizontal.png" alt="ORESADE" width={150} height={35} className="h-8 w-auto" />
        <Sheet>
          <SheetTrigger asChild><Button variant="outline" size="icon" aria-label="Menu"><Menu /></Button></SheetTrigger>
          <SheetContent side="left" className="w-64 border-0 p-0">
            <SheetTitle className="sr-only">Menu de la console</SheetTitle>
            <Nav {...props} />
          </SheetContent>
        </Sheet>
      </div>
    </>
  )
}
