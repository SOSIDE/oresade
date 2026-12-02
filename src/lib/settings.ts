import "server-only"
import { cache } from "react"
import { prisma } from "@/lib/prisma"

export const DEFAULT_SETTINGS = {
  site_name: "ORESADE",
  site_fullname: "Organisation pour la Résilience, la Santé et le Développement Éducatif",
  hero_title: "Ensemble, bâtissons des communautés résilientes au Sud-Kivu",
  hero_text:
    "L'ORESADE accompagne les communautés vulnérables à travers une approche intégrée, participative et inclusive, combinant l'assistance humanitaire d'urgence, le relèvement précoce et le développement durable.",
  vision:
    "L'ORESADE rêve d'une société congolaise juste, solidaire et résiliente, où chaque communauté rurale et urbaine, en particulier les couches les plus vulnérables, jouit de ses droits fondamentaux, d'un accès équitable à l'éducation, aux soins de santé de qualité, à la sécurité alimentaire et à l'autonomie socio-économique dans un environnement préservé.",
  mission:
    "Accompagner les communautés vulnérables à travers une approche intégrée, participative et inclusive, combinant l'assistance humanitaire d'urgence, le relèvement précoce et le développement durable, en plaçant l'humain et la protection des droits de l'enfant et de la femme au cœur de toute action.",
  address: "Bukavu, Province du Sud-Kivu, République Démocratique du Congo",
  phone: "",
  email: "",
  facebook: "",
  x: "",
  linkedin: "",
  youtube: "",
  coordinator_name: "Ir. Joseph ZAKATINDI LUSOMBO",
  chair_name: "MALANGA MIKALANO Clémentine",
  map_center_lat: "-2.85",
  map_center_lng: "28.75",
  map_zoom: "8",
  donate_text:
    "Votre soutien permet de scolariser des enfants vulnérables, de prendre en charge des survivantes de violences et de relancer l'agriculture familiale.",
}

export type SettingKey = keyof typeof DEFAULT_SETTINGS
export type Settings = Record<SettingKey, string>

export const getSettings = cache(async (): Promise<Settings> => {
  const rows = await prisma.setting.findMany()
  const out = { ...DEFAULT_SETTINGS } as Settings
  for (const r of rows) {
    if (r.key in out) out[r.key as SettingKey] = r.value
  }
  return out
})
