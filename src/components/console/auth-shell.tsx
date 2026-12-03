import Image from "next/image"
import Link from "next/link"

export function AuthShell({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-canvas px-5 py-12">
      <div className="w-full max-w-[400px]">
        <div className="mb-8 flex flex-col items-center text-center">
          <Image src="/img/emblem.png" alt="ORESADE" width={64} height={61} />
          <h1 className="mt-5 text-[28px] font-semibold tracking-[-0.024em] text-ink">{title}</h1>
          <p className="mt-1 text-[15px] text-ink-2">{subtitle}</p>
        </div>
        <div className="rounded-[24px] bg-white p-7 shadow-[0_2px_12px_rgba(0,0,0,0.04)]">{children}</div>
        <p className="mt-6 text-center text-[13px]"><Link href="/" className="link-more">‹ Retour au site</Link></p>
      </div>
    </div>
  )
}
