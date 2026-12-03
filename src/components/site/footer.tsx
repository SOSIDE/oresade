import Image from "next/image"
import Link from "next/link"
import type { Settings } from "@/lib/settings"
import { NAV } from "@/lib/nav"

export function SiteFooter({ s }: { s: Settings }) {
  const socials = [
    { href: s.facebook, label: "Facebook" },
    { href: s.linkedin, label: "LinkedIn" },
    { href: s.youtube, label: "YouTube" },
    { href: s.x, label: "X" },
  ].filter((x) => x.href)
  return (
    <footer className="bg-canvas text-[12px] leading-[1.5] text-ink-2">
      <div className="mx-auto max-w-[1080px] px-5 pt-10 pb-8">
        <p className="border-b border-hairline pb-6 text-ink-2">
          L'ORESADE est une organisation non gouvernementale de droit congolais, humanitaire et apolitique, née à Bukavu.
          Les projets présentés sur ce site sont mis en œuvre avec les communautés du Sud-Kivu et leurs partenaires.
        </p>
        <div className="grid gap-8 py-8 sm:grid-cols-3">
          <div>
            <h2 className="mb-2.5 font-semibold text-ink">Explorer</h2>
            <ul className="space-y-2">
              {NAV.slice(1, 5).map((n) => (
                <li key={n.href}><Link href={n.href} className="hover:text-ink hover:underline">{n.label}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="mb-2.5 font-semibold text-ink">Transparence</h2>
            <ul className="space-y-2">
              <li><Link href="/rapports" className="hover:text-ink hover:underline">Rapports et publications</Link></li>
              <li><Link href="/a-propos" className="hover:text-ink hover:underline">Gouvernance</Link></li>
              <li><Link href="/api/projets" className="hover:text-ink hover:underline">Données ouvertes des projets</Link></li>
            </ul>
          </div>
          <div>
            <h2 className="mb-2.5 font-semibold text-ink">Nous joindre</h2>
            <ul className="space-y-2">
              <li>{s.address}</li>
              {s.phone && <li><a href={`tel:${s.phone.replace(/\s/g, "")}`} className="hover:text-ink hover:underline">{s.phone}</a></li>}
              {s.email && <li><a href={`mailto:${s.email}`} className="hover:text-ink hover:underline">{s.email}</a></li>}
              <li><Link href="/contact" className="hover:text-ink hover:underline">Écrire à l'équipe</Link></li>
              {socials.map(({ href, label }) => (
                <li key={label}><a href={href} target="_blank" rel="noopener noreferrer" className="hover:text-ink hover:underline">{label}</a></li>
              ))}
            </ul>
          </div>
        </div>
        <div className="flex flex-col gap-3 border-t border-hairline pt-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <Image src="/img/emblem.png" alt="" width={28} height={27} className="h-6 w-auto" />
            <span>© {new Date().getFullYear()} ORESADE · Bukavu, Sud-Kivu, RD Congo</span>
          </div>
          <Link href="/console" className="hover:text-ink hover:underline">Espace équipe</Link>
        </div>
      </div>
    </footer>
  )
}
