"use client"

import { useEffect } from "react"
import { useFormStatus } from "react-dom"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { Loader2, Save } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"

export function SubmitButton({ children = "Enregistrer" }: { children?: React.ReactNode }) {
  const { pending } = useFormStatus()
  return (
    <Button type="submit" disabled={pending} className="rounded-full bg-brand-dark hover:bg-[#005a8b]">
      {pending ? <Loader2 className="animate-spin" /> : <Save />} {pending ? "Enregistrement…" : children}
    </Button>
  )
}

/** Affiche une notification à partir de ?ok=… dans l'URL, puis nettoie l'URL. */
export function FlashFromQuery() {
  const sp = useSearchParams()
  const router = useRouter()
  const pathname = usePathname()
  const ok = sp.get("ok")
  useEffect(() => {
    if (!ok) return
    toast.success(ok)
    router.replace(pathname, { scroll: false })
  }, [ok, pathname, router])
  return null
}
