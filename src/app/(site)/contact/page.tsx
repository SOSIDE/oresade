import type { Metadata } from "next"
import { PageHero } from "@/components/site/blocks"
import { StaticMap } from "@/components/map/static-map"
import { getSettings } from "@/lib/settings"
import { ContactForm } from "./contact-form"

export const metadata: Metadata = { title: "Contact" }

export default async function ContactPage({ searchParams }: { searchParams: Promise<{ sujet?: string }> }) {
  const [{ sujet }, s] = await Promise.all([searchParams, getSettings()])
  const partenariat = sujet === "partenariat"
  return (
    <>
      <PageHero
        kicker="Contact"
        title={partenariat ? "Parlons de ce que nous pourrions faire ensemble." : "Écrivez-nous."}
        subtitle="Partenaire, bailleur, autorité, journaliste ou simple voisin : votre message arrive directement à l'équipe de coordination à Bukavu."
      />
      <section className="mx-auto grid max-w-[1080px] gap-12 px-5 pb-24 lg:grid-cols-[1fr_340px]">
        <ContactForm defaultSubject={partenariat ? "Partenariat avec l'ORESADE" : undefined} />
        <aside className="space-y-4">
          <StaticMap lat={-2.5083} lng={28.8608} zoom={12} color="#009edb" label="Bukavu" className="aspect-[4/3] rounded-[28px]" />
          <div className="rounded-[28px] bg-canvas p-7 text-[15px] leading-[1.55]">
            <h2 className="font-semibold text-ink">Siège de l'ORESADE</h2>
            <p className="mt-1 text-ink-2">{s.address}</p>
            {s.phone && <p className="mt-4"><a href={`tel:${s.phone.replace(/\s/g, "")}`} className="link-more">{s.phone}</a></p>}
            {s.email && <p className={s.phone ? "" : "mt-4"}><a href={`mailto:${s.email}`} className="link-more">{s.email}</a></p>}
          </div>
        </aside>
      </section>
    </>
  )
}
