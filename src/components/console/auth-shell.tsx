import Image from "next/image"
import Link from "next/link"

export function AuthShell({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-navy-dark via-navy to-[#0a5a8f] p-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-2xl">
        <div className="mb-6 flex flex-col items-center text-center">
          <Image src="/img/emblem.png" alt="ORESADE" width={84} height={80} />
          <h1 className="mt-4 text-xl font-bold text-navy">{title}</h1>
          <p className="text-sm text-muted-foreground">{subtitle}</p>
        </div>
        {children}
        <p className="mt-6 text-center text-xs text-muted-foreground"><Link href="/" className="hover:underline">← Retour au site public</Link></p>
      </div>
    </div>
  )
}
