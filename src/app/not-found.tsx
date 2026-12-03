import Link from "next/link"

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-5 text-center">
      <p className="t-eyebrow text-brand-dark">Erreur 404</p>
      <h1 className="t-hero mt-3 text-ink">Cette page n'existe pas.</h1>
      <p className="t-lead mt-4 max-w-[30rem]">Elle a peut-être été déplacée, ou le lien est incomplet.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-x-7 gap-y-3 text-[17px]">
        <Link href="/" className="link-more">Revenir à l'accueil ›</Link>
        <Link href="/projets" className="link-more">Voir la carte des projets ›</Link>
      </div>
    </div>
  )
}
