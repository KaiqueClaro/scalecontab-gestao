import { requireSession } from "@/lib/session";
import { Sidebar } from "@/components/sidebar";
import { db } from "@/db";
import { organizations } from "@/db/schema";
import { eq } from "drizzle-orm";

export default async function DashboardGroupLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireSession();

  const org = await db.query.organizations.findFirst({
    where: eq(organizations.id, session.user.organizationId),
  });

  return (
    <div className="flex min-h-screen bg-bg">
      <Sidebar
        officeName={org?.name ?? "Meu escritório"}
        userName={session.user.name ?? "Usuário"}
      />
      <main className="flex-1 overflow-y-auto">{children}</main>
    </div>
  );
}
