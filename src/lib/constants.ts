import type { Domain, ProjectStatus, ReportCategory } from "@prisma/client"

export const DOMAINS: Record<Domain, { label: string; short: string; color: string; description: string }> = {
  EDUCATION: {
    label: "Éducation, Protection de l'Enfance & Walimu Kesho",
    short: "Éducation",
    color: "#1F7AE0",
    description:
      "Scolarisation et protection des enfants orphelins et vulnérables, infrastructures scolaires, qualité de l'enseignement et épargne-crédit des enseignants « Walimu Kesho ».",
  },
  SANTE: {
    label: "Santé communautaire & prise en charge des VBG",
    short: "Santé & VBG",
    color: "#D93F57",
    description:
      "Soins de santé primaires, eau-hygiène-assainissement (WASH), santé de la reproduction et prise en charge holistique des survivant(e)s de violences basées sur le genre.",
  },
  AGRO: {
    label: "Sécurité alimentaire & Développement rural",
    short: "Sécurité alimentaire",
    color: "#3E9A3A",
    description:
      "Relance de la production agricole durable, accès aux intrants, lutte contre la malnutrition et structuration des filières agricoles locales.",
  },
  AVEC: {
    label: "Microfinance communautaire & AVEC",
    short: "Microfinance & AVEC",
    color: "#E59A0B",
    description:
      "Associations Villageoises d'Épargne et de Crédit, éducation financière, entrepreneuriat des femmes et des jeunes, activités génératrices de revenus.",
  },
  ENVIRONNEMENT: {
    label: "Développement durable & Environnement",
    short: "Environnement",
    color: "#0E8C7F",
    description:
      "Gestion durable des ressources naturelles, agroforesterie, reboisement, énergies alternatives et adaptation au changement climatique.",
  },
}

export const DOMAIN_KEYS = Object.keys(DOMAINS) as Domain[]

export const PROJECT_STATUS: Record<ProjectStatus, string> = {
  PLANIFIE: "Planifié",
  EN_COURS: "En cours",
  TERMINE: "Terminé",
}

export const REPORT_CATEGORY: Record<ReportCategory, string> = {
  ANNUEL: "Rapport annuel",
  NARRATIF: "Rapport narratif",
  FINANCIER: "Rapport financier",
  AUDIT: "Audit",
  EVALUATION: "Évaluation / Étude",
  INSTITUTIONNEL: "Document institutionnel",
  AUTRE: "Autre",
}

export const TERRITORIES = [
  "Bukavu (ville)",
  "Kabare",
  "Kalehe",
  "Idjwi",
  "Walungu",
  "Mwenga",
  "Shabunda",
  "Uvira",
  "Fizi",
  "Autre",
]

export const ARTICLE_CATEGORIES = ["Actualité", "Témoignage", "Communiqué", "Événement", "Plaidoyer"]

export const REPORT_EXTENSIONS = ["pdf", "doc", "docx", "xls", "xlsx", "ppt", "pptx", "odt", "ods", "csv", "zip"]
export const IMAGE_EXTENSIONS = ["jpg", "jpeg", "png", "webp"]
export const MAX_REPORT_MB = 50
export const MAX_IMAGE_MB = 8
