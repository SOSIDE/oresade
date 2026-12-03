"use client"

import { useActionState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { setupAdmin, type SetupState } from "./actions"

export function SetupForm() {
  const [state, action, pending] = useActionState<SetupState, FormData>(setupAdmin, {})
  return (
    <form action={action} className="space-y-4">
      <div className="space-y-2"><Label htmlFor="name">Nom complet</Label><Input id="name" name="name" required /></div>
      <div className="space-y-2"><Label htmlFor="email">Adresse e-mail</Label><Input id="email" name="email" type="email" required /></div>
      <div className="space-y-2"><Label htmlFor="password">Mot de passe (10 caractères minimum)</Label><Input id="password" name="password" type="password" minLength={10} autoComplete="new-password" required /></div>
      {state.error && <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">{state.error}</p>}
      <Button type="submit" className="w-full rounded-full bg-brand-dark hover:bg-[#005a8b]" disabled={pending}>Créer le compte administrateur</Button>
    </form>
  )
}
