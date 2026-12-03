import type { Metadata, Viewport } from "next"
import { Toaster } from "@/components/ui/sonner"
import "./globals.css"

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: {
    default: "ORESADE – Organisation pour la Résilience, la Santé et le Développement Éducatif",
    template: "%s | ORESADE",
  },
  description:
    "ONG de droit congolais basée à Bukavu (Sud-Kivu, RDC) : éducation, santé et VBG, sécurité alimentaire, microfinance AVEC et environnement.",
  openGraph: { images: ["/img/logo_oresade.png"], locale: "fr_FR", type: "website" },
}

export const viewport: Viewport = { themeColor: "#ffffff" }

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body className="font-sans">
        {children}
        <Toaster position="top-center" />
      </body>
    </html>
  )
}
