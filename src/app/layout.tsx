import type { Metadata } from "next"
import { Inter } from "next/font/google"
import { Toaster } from "@/components/ui/sonner"
import "./globals.css"

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" })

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

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body className={`${inter.variable} font-sans`}>
        {children}
        <Toaster richColors position="top-right" />
      </body>
    </html>
  )
}
