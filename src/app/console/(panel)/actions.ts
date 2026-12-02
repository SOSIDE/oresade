"use server"

import { revalidatePath } from "next/cache"
import { prisma } from "@/lib/prisma"
import { requireAdmin } from "@/lib/auth"
import { deleteStoredFile } from "@/lib/storage"

export async function deleteDemoData() {
  await requireAdmin()
  const [projects, articles] = await Promise.all([
    prisma.project.findMany({ where: { isDemo: true }, select: { coverUrl: true } }),
    prisma.article.findMany({ where: { isDemo: true }, select: { coverUrl: true } }),
  ])
  await prisma.$transaction([prisma.project.deleteMany({ where: { isDemo: true } }), prisma.article.deleteMany({ where: { isDemo: true } })])
  await Promise.all([...projects, ...articles].map((x) => deleteStoredFile(x.coverUrl)))
  revalidatePath("/", "layout")
}
