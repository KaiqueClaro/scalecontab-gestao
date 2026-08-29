import { requireSession } from "@/lib/session";
import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";

export default async function UsuariosPage() {
  const session = await requireSession();
  const orgUsers = await db.query.users.findMany({
    where: eq(users.organizationId, session.user.organizationId),
  });

  return (
    <div className="mx-auto max-w-2xl px-8 py-8">
      <h1 className="mb-6 font-display text-2xl font-semibold text-ink">Usuários</h1>
      <div className="overflow-hidden rounded-xl border border-border bg-surface">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-bg text-left text-xs font-medium text-ink-muted">
              <th className="px-4 py-3">Nome</th>
              <th className="px-4 py-3">E-mail</th>
              <th className="px-4 py-3">Perfil</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {orgUsers.map((u) => (
              <tr key={u.id} className="border-b border-border last:border-0">
                <td className="px-4 py-3 font-medium text-ink">{u.name}</td>
                <td className="px-4 py-3 text-ink-muted">{u.email}</td>
                <td className="px-4 py-3 capitalize text-ink-muted">{u.role}</td>
                <td className="px-4 py-3 capitalize text-ink-muted">{u.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
