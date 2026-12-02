import Image from "next/image"
import Link from "next/link"
import { Mail, MapPin, Phone } from "lucide-react"
import type { Settings } from "@/lib/settings"
import { NAV } from "@/lib/nav"

export function SiteFooter({ s }: { s: Settings }) {
  const socials = [
    { href: s.facebook, label: "Facebook", short: "f" },
    { href: s.linkedin, label: "LinkedIn", short: "in" },
    { href: s.youtube, label: "YouTube", short: "▶" },
    { href: s.x, label: "X", short: "X" },
  ].filter((x) => x.href)
  return (
    <footer className="bg-navy-dark text-slate-300">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-4 lg:col-span-2">
          <Image src="/img/logo_horizontal_blanc.png" alt="ORESADE" width={240} height={56} className="h-12 w-auto" />
          <p className="max-w-md text-sm leading-6 text-slate-400">{s.site_fullname}. ONG/ASBL de droit congolais, humanitaire et apolitique, au service des communautés vulnérables du Sud-Kivu.</p>
          {socials.length > 0 && (
            <div className="flex gap-2">
              {socials.map(({ href, label, short }) => (
                <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label} title={label} className="flex size-9 items-center justify-center rounded-full bg-white/10 text-sm font-bold text-white hover:bg-brand">
                  {short}
                </a>
              ))}
            </div>
          )}
        </div>
        <div>
          <h3 className="mb-4 text-sm font-semibold tracking-wider text-white uppercase">Navigation</h3>
          <ul className="space-y-2 text-sm">
            {NAV.map((n) => (
              <li key={n.href}><Link href={n.href} className="hover:text-white">{n.label}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="mb-4 text-sm font-semibold tracking-wider text-white uppercase">Contact</h3>
          <ul className="space-y-3 text-sm">
            <li className="flex gap-2"><MapPin className="mt-0.5 size-4 shrink-0 text-brand" />{s.address}</li>
            {s.phone && <li className="flex gap-2"><Phone className="mt-0.5 size-4 shrink-0 text-brand" /><a href={`tel:${s.phone.replace(/\s/g, "")}`}>{s.phone}</a></li>}
            {s.email && <li className="flex gap-2"><Mail className="mt-0.5 size-4 shrink-0 text-brand" /><a href={`mailto:${s.email}`}>{s.email}</a></li>}
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-5 text-xs text-slate-500 sm:flex-row sm:px-6">
          <span>© {new Date().getFullYear()} ORESADE – Tous droits réservés.</span>
          <Link href="/console" className="hover:text-slate-300">Espace d'administration</Link>
        </div>
      </div>
    </footer>
  )
}
