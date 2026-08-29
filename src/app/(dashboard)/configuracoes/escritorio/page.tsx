import { requireSession } from "@/lib/session";
import { db } from "@/db";
import { organizations } from "@/db/schema";
import { eq } from "drizzle-orm";
import { Input, Label } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default async function EscritorioPage() {
  const session = await requireSession();
  const org = await db.query.organizations.findFirst({
    where: eq(organizations.id, session.user.organizationId),
  });

  return (
    <div className="mx-auto max-w-lg px-8 py-8">
      <h1 className="mb-6 font-display text-2xl font-semibold text-ink">Meu Escritório</h1>
      <div className="space-y-4 rounded-xl border border-border bg-surface p-5">
        <div>
          <Label htmlFor="name">Nome do escritório</Label>
          <Input id="name" defaultValue={org?.name} disabled />
        </div>
        <div>
          <Label>Plano</Label>
          <p className="text-sm text-ink capitalize">{org?.plan}</p>
        </div>
        <div>
          <Label>Status</Label>
          <p className="text-sm capitalize text-ink">{org?.status}</p>
        </div>
        <Button variant="secondary" disabled>
          Salvar (em breve)
        </Button>
      </div>
    </div>
  );
}
