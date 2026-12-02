import type { Metadata } from "next"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { PageHeader } from "@/components/console/page-header"
import { DeleteButton } from "@/components/console/delete-button"
import { prisma } from "@/lib/prisma"
import { requireAdmin } from "@/lib/auth"
import { fmtDate } from "@/lib/format"
import { deleteUser, setRole } from "./actions"
import { ChangePasswordForm, CreateUserForm } from "./forms"

export const metadata: Metadata = { title: "Utilisateurs" }

export default async function UsersPage() {
  const me = await requireAdmin()
  const users = await prisma.user.findMany({ orderBy: { createdAt: "asc" } })
  return (
    <>
      <PageHeader title="Utilisateurs" description="Comptes ayant accès à la console d'administration." />
      <div className="mb-6 overflow-hidden rounded-xl border bg-card shadow-sm">
        <Table>
          <TableHeader><TableRow><TableHead>Nom</TableHead><TableHead>E-mail</TableHead><TableHead>Rôle</TableHead><TableHead>Dernière connexion</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
          <TableBody>
            {users.map((u) => (
              <TableRow key={u.id}>
                <TableCell className="font-medium">{u.name}{u.id === me.id && <span className="text-muted-foreground"> (vous)</span>}</TableCell>
                <TableCell className="text-sm">{u.email}</TableCell>
                <TableCell><Badge variant={u.role === "ADMIN" ? "default" : "secondary"}>{u.role === "ADMIN" ? "Administrateur" : "Éditeur"}</Badge></TableCell>
                <TableCell className="text-sm">{u.lastLoginAt ? fmtDate(u.lastLoginAt, { dateStyle: "medium", timeStyle: "short" }) : "Jamais"}</TableCell>
                <TableCell className="text-right">
                  {u.id !== me.id && (
                    <div className="flex justify-end gap-1">
                      <form action={async () => { "use server"; await setRole(u.id, u.role === "ADMIN" ? "EDITOR" : "ADMIN") }}>
                        <Button type="submit" variant="outline" size="sm">{u.role === "ADMIN" ? "Passer éditeur" : "Passer admin"}</Button>
                      </form>
                      <DeleteButton action={deleteUser.bind(null, u.id)} description={`Le compte de ${u.name} sera supprimé. Ses articles et rapports seront conservés.`} />
                    </div>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <div className="grid max-w-4xl gap-6">
        <CreateUserForm />
        <ChangePasswordForm />
      </div>
    </>
  )
}
