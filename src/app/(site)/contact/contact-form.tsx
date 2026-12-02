"use client"

import { useActionState } from "react"
import { CheckCircle2, Send } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { sendContact, type ContactState } from "./actions"

export function ContactForm({ defaultSubject }: { defaultSubject?: string }) {
  const [state, action, pending] = useActionState<ContactState, FormData>(sendContact, {})
  if (state.ok) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-xl border bg-card p-10 text-center">
        <CheckCircle2 className="size-12 text-green-600" />
        <h2 className="text-xl font-semibold text-navy">Message envoyé</h2>
        <p className="text-muted-foreground">Merci ! L'équipe de l'ORESADE vous répondra dans les meilleurs délais.</p>
      </div>
    )
  }
  return (
    <form action={action} className="space-y-4 rounded-xl border bg-card p-6 shadow-sm">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2"><Label htmlFor="name">Nom complet *</Label><Input id="name" name="name" required /></div>
        <div className="space-y-2"><Label htmlFor="email">E-mail *</Label><Input id="email" name="email" type="email" required /></div>
        <div className="space-y-2"><Label htmlFor="phone">Téléphone</Label><Input id="phone" name="phone" /></div>
        <div className="space-y-2"><Label htmlFor="subject">Objet</Label><Input id="subject" name="subject" defaultValue={defaultSubject} /></div>
      </div>
      <div className="space-y-2"><Label htmlFor="body">Message *</Label><Textarea id="body" name="body" rows={6} required /></div>
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      {state.error && <p className="text-sm text-destructive">{state.error}</p>}
      <Button type="submit" disabled={pending} className="bg-brand hover:bg-brand-dark"><Send /> {pending ? "Envoi…" : "Envoyer le message"}</Button>
    </form>
  )
}
