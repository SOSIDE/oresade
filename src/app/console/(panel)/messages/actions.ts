"use server"

import { revalidatePath } from "next/cache"
import { prisma } from "@/lib/prisma"
import { requireUser } from "@/lib/auth"

export async function toggleRead(id: string, isRead: boolean) {
  await requireUser()
  await prisma.message.update({ where: { id }, data: { isRead } })
  revalidatePath("/console", "layout")
}

export async function deleteMessage(id: string) {
  await requireUser()
  await prisma.message.delete({ where: { id } }).catch(() => null)
  revalidatePath("/console", "layout")
}
