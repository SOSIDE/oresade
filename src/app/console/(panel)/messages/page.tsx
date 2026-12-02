import type { Metadata } from "next"
import { Mail, MailOpen, Phone, Reply } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { PageHeader } from "@/components/console/page-header"
import { DeleteButton } from "@/components/console/delete-button"
import { prisma } from "@/lib/prisma"
import { fmtDate } from "@/lib/format"
import { cn } from "@/lib/utils"
import { deleteMessage, toggleRead } from "./actions"

export const metadata: Metadata = { title: "Messages" }

export default async function MessagesPage() {
  const messages = await prisma.message.findMany({ orderBy: { createdAt: "desc" }, take: 200 })
  return (
    <>
      <PageHeader title="Messages" description="Messages reçus via le formulaire de contact du site." />
      {messages.length === 0 ? (
        <p className="rounded-xl border bg-card py-16 text-center text-muted-foreground">Aucun message pour le moment.</p>
      ) : (
        <div className="space-y-3">
          {messages.map((m) => (
            <details key={m.id} className={cn("group rounded-xl border bg-card shadow-sm", !m.isRead && "border-l-4 border-l-brand")}>
              <summary className="flex cursor-pointer list-none items-center gap-3 p-4">
                {m.isRead ? <MailOpen className="size-5 text-muted-foreground" /> : <Mail className="size-5 text-brand" />}
                <div className="min-w-0 flex-1">
                  <div className={cn("truncate", !m.isRead && "font-semibold")}>{m.subject || "(sans objet)"}</div>
                  <div className="truncate text-xs text-muted-foreground">{m.name} · {m.email} · {fmtDate(m.createdAt, { dateStyle: "medium", timeStyle: "short" })}</div>
                </div>
                {!m.isRead && <Badge className="bg-brand">Nouveau</Badge>}
              </summary>
              <div className="space-y-4 border-t px-4 py-4">
                <p className="text-sm whitespace-pre-wrap">{m.body}</p>
                {m.phone && <p className="flex items-center gap-2 text-sm text-muted-foreground"><Phone className="size-4" />{m.phone}</p>}
                <div className="flex flex-wrap gap-2">
                  <Button asChild size="sm" className="bg-navy"><a href={`mailto:${m.email}?subject=${encodeURIComponent("Re: " + (m.subject || "Votre message à l'ORESADE"))}`}><Reply /> Répondre par e-mail</a></Button>
                  <form action={toggleRead.bind(null, m.id, !m.isRead)}>
                    <Button type="submit" size="sm" variant="outline">{m.isRead ? "Marquer non lu" : "Marquer comme lu"}</Button>
                  </form>
                  <DeleteButton action={deleteMessage.bind(null, m.id)} description="Ce message sera définitivement supprimé." />
                </div>
              </div>
            </details>
          ))}
        </div>
      )}
    </>
  )
}
