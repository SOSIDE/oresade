"use client"

import { useActionState, useEffect, useRef } from "react"
import { toast } from "sonner"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { FormSection } from "@/components/console/page-header"
import { SubmitButton } from "@/components/console/ui"
import { changeOwnPassword, createUser, type FormState } from "./actions"

function useToastState(state: FormState, form: React.RefObject<HTMLFormElement | null>) {
  useEffect(() => {
    if (state.ok) { toast.success(state.ok); form.current?.reset() }
    if (state.error) toast.error(state.error)
  }, [state, form])
}

export function CreateUserForm() {
  const [state, action] = useActionState<FormState, FormData>(createUser, {})
  const ref = useRef<HTMLFormElement>(null)
  useToastState(state, ref)
  return (
    <FormSection title="Ajouter un utilisateur" description="Les éditeurs gèrent le contenu ; les administrateurs gèrent aussi les comptes.">
      <form ref={ref} action={action} className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2"><Label htmlFor="name">Nom complet</Label><Input id="name" name="name" required /></div>
        <div className="space-y-2"><Label htmlFor="email">E-mail</Label><Input id="email" name="email" type="email" required /></div>
        <div className="space-y-2">
          <Label>Rôle</Label>
          <Select name="role" defaultValue="EDITOR">
            <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
            <SelectContent><SelectItem value="EDITOR">Éditeur</SelectItem><SelectItem value="ADMIN">Administrateur</SelectItem></SelectContent>
          </Select>
        </div>
        <div className="space-y-2"><Label htmlFor="password">Mot de passe provisoire</Label><Input id="password" name="password" type="password" minLength={10} autoComplete="new-password" required /></div>
        <div className="sm:col-span-2"><SubmitButton>Créer le compte</SubmitButton></div>
      </form>
    </FormSection>
  )
}

export function ChangePasswordForm() {
  const [state, action] = useActionState<FormState, FormData>(changeOwnPassword, {})
  const ref = useRef<HTMLFormElement>(null)
  useToastState(state, ref)
  return (
    <FormSection title="Mon mot de passe">
      <form ref={ref} action={action} className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2"><Label htmlFor="current">Mot de passe actuel</Label><Input id="current" name="current" type="password" autoComplete="current-password" required /></div>
        <div className="space-y-2"><Label htmlFor="next">Nouveau mot de passe</Label><Input id="next" name="next" type="password" minLength={10} autoComplete="new-password" required /></div>
        <div className="sm:col-span-2"><SubmitButton>Changer le mot de passe</SubmitButton></div>
      </form>
    </FormSection>
  )
}
