import Image from "next/image"
import Link from "next/link"
import { Button } from "@/components/ui/button"

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center">
      <Image src="/img/emblem.png" alt="" width={120} height={114} />
      <h1 className="text-3xl font-bold text-navy">Page introuvable</h1>
      <p className="text-muted-foreground">La page demandée n'existe pas ou a été déplacée.</p>
      <Button asChild className="bg-brand hover:bg-brand-dark"><Link href="/">Retour à l'accueil</Link></Button>
    </div>
  )
}
