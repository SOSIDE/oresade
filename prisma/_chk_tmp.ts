import { PrismaClient } from "@prisma/client"
const p = new PrismaClient()
;(async () => {
  const proj = await p.project.findMany({ where: { title: { startsWith: "TEST" } }, select: { id: true, title: true, domain: true, lat: true, lng: true } })
  const users = await p.user.findMany({ select: { id: true, email: true, role: true } })
  console.log(JSON.stringify({ projetsTest: proj, users }, null, 1))
  await p.$disconnect()
})()
