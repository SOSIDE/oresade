"use server"

import { revalidatePath } from "next/cache"
import { prisma } from "@/lib/prisma"
import { requireUser } from "@/lib/auth"
import { DEFAULT_SETTINGS, type SettingKey } from "@/lib/settings"

export type FormState = { error?: string; ok?: boolean }

const URL_KEYS: SettingKey[] = ["facebook", "x", "linkedin", "youtube"]
const NUM_KEYS: SettingKey[] = ["map_center_lat", "map_center_lng", "map_zoom"]

export async function saveSettings(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireUser()
  const entries: [SettingKey, string][] = []
  for (const key of Object.keys(DEFAULT_SETTINGS) as SettingKey[]) {
    const raw = formData.get(key)
    if (raw === null) continue
    const value = String(raw).trim().slice(0, 4000)
    if (URL_KEYS.includes(key) && value && !/^https:\/\//.test(value)) return { error: `Le lien « ${key} » doit commencer par https://` }
    if (NUM_KEYS.includes(key) && (value === "" || isNaN(Number(value)))) return { error: `Valeur numérique attendue pour « ${key} »` }
    if (key === "email" && value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return { error: "Adresse e-mail invalide" }
    entries.push([key, value])
  }
  await prisma.$transaction(entries.map(([key, value]) => prisma.setting.upsert({ where: { key }, create: { key, value }, update: { value } })))
  revalidatePath("/", "layout")
  return { ok: true }
}
