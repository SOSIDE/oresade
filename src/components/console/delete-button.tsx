"use client"

import { useTransition } from "react"
import { Trash2 } from "lucide-react"
import { toast } from "sonner"
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"

/** Bouton de suppression avec confirmation, appelant une action serveur. */
export function DeleteButton({
  action,
  label = "Supprimer",
  title = "Confirmer la suppression",
  description = "Cette action est définitive et ne peut pas être annulée.",
  iconOnly = true,
}: {
  action: () => Promise<{ error?: string } | void>
  label?: string
  title?: string
  description?: string
  iconOnly?: boolean
}) {
  const [pending, start] = useTransition()
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant={iconOnly ? "ghost" : "destructive"} size={iconOnly ? "icon" : "default"} aria-label={label} disabled={pending}>
          <Trash2 className={iconOnly ? "text-destructive" : ""} />{!iconOnly && label}
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Annuler</AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            onClick={() =>
              start(async () => {
                const res = await action()
                if (res && "error" in res && res.error) toast.error(res.error)
                else toast.success("Supprimé")
              })
            }
          >
            {label}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
