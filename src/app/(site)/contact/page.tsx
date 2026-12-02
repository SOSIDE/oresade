import type { Metadata } from "next"
import { Mail, MapPin, Phone } from "lucide-react"
import { PageHero } from "@/components/site/blocks"
import { getSettings } from "@/lib/settings"
import { ContactForm } from "./contact-form"

export const metadata: Metadata = { title: "Contact" }

export default async function ContactPage({ searchParams }: { searchParams: Promise<{ sujet?: string }> }) {
  const [{ sujet }, s] = await Promise.all([searchParams, getSettings()])
  const defaultSubject = sujet === "partenariat" ? "Partenariat / soutien à l'ORESADE" : undefined
  return (
    <>
      <PageHero kicker="Contact" title="Écrivez-nous" subtitle="Partenaires, bailleurs, autorités, communautés : notre équipe est à votre écoute." />
      <section className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[1fr_380px]">
        <ContactForm defaultSubject={defaultSubject} />
        <aside className="space-y-4">
          <div className="space-y-4 rounded-xl bg-navy p-6 text-white">
            <h2 className="text-lg font-semibold">Siège social</h2>
            <p className="flex gap-3 text-sm text-slate-200"><MapPin className="size-5 shrink-0 text-brand" />{s.address}</p>
            {s.phone && <p className="flex gap-3 text-sm"><Phone className="size-5 shrink-0 text-brand" /><a href={`tel:${s.phone.replace(/\s/g, "")}`}>{s.phone}</a></p>}
            {s.email && <p className="flex gap-3 text-sm"><Mail className="size-5 shrink-0 text-brand" /><a href={`mailto:${s.email}`}>{s.email}</a></p>}
          </div>
          <iframe
            title="Localisation de Bukavu"
            className="h-64 w-full rounded-xl border"
            loading="lazy"
            src="https://www.openstreetmap.org/export/embed.html?bbox=28.80%2C-2.54%2C28.90%2C-2.47&layer=mapnik&marker=-2.5083%2C28.8608"
          />
        </aside>
      </section>
    </>
  )
}
