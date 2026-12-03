"use client"

import { useActionState } from "react"
import { CheckCircle2 } from "lucide-react"
import { cn } from "@/lib/utils"
import { sendContact, type ContactState } from "./actions"

const field = "h-12 w-full rounded-xl border border-transparent bg-canvas px-4 text-[17px] text-ink outline-none transition placeholder:text-ink-3 focus:border-brand focus:bg-white"

function Field({ id, label, children, className }: { id: string; label: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <label htmlFor={id} className="block text-[13px] font-medium text-ink-2">{label}</label>
      {children}
    </div>
  )
}

export function ContactForm({ defaultSubject }: { defaultSubject?: string }) {
  const [state, action, pending] = useActionState<ContactState, FormData>(sendContact, {})
  if (state.ok) {
    return (
      <div className="flex flex-col items-start gap-3 rounded-[28px] bg-canvas p-10">
        <CheckCircle2 className="size-9 text-[#248a3d]" strokeWidth={1.75} />
        <h2 className="t-title text-ink">Merci, votre message est bien arrivé.</h2>
        <p className="text-[17px] text-ink-2">Une personne de l'équipe vous répondra par e-mail dès que possible.</p>
      </div>
    )
  }
  return (
    <form action={action} className="grid gap-5 sm:grid-cols-2">
      <Field id="name" label="Nom complet"><input id="name" name="name" required autoComplete="name" className={field} /></Field>
      <Field id="email" label="Adresse e-mail"><input id="email" name="email" type="email" required autoComplete="email" className={field} /></Field>
      <Field id="phone" label="Téléphone (facultatif)"><input id="phone" name="phone" autoComplete="tel" className={field} /></Field>
      <Field id="subject" label="Objet"><input id="subject" name="subject" defaultValue={defaultSubject} className={field} /></Field>
      <Field id="body" label="Votre message" className="sm:col-span-2">
        <textarea id="body" name="body" rows={6} required className={cn(field, "h-auto resize-y py-3 leading-[1.5]")} />
      </Field>
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      {state.error && <p className="text-[15px] text-destructive sm:col-span-2" role="alert">{state.error}</p>}
      <div className="sm:col-span-2">
        <button type="submit" disabled={pending} className="rounded-full bg-brand-dark px-7 py-3 text-[17px] font-medium text-white transition-colors hover:bg-[#005a8b] disabled:opacity-60">
          {pending ? "Envoi…" : "Envoyer"}
        </button>
      </div>
    </form>
  )
}
