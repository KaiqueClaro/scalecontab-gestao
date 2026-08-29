import { requireSession } from "@/lib/session";
import { db } from "@/db";
import { leads } from "@/db/schema";
import { eq } from "drizzle-orm";
import { STAGE_LABEL, SOURCES } from "@/lib/pipeline";
import { formatCurrency } from "@/lib/utils";
import Link from "next/link";
import { NewLeadButton } from "../pipeline/new-lead-button";
import { ContactsTable } from "./contacts-table";

export default async function ContatosPage() {
  const session = await requireSession();

  const allLeads = await db.query.leads.findMany({
    where: eq(leads.organizationId, session.user.organizationId),
    orderBy: (l, { desc }) => [desc(l.updatedAt)],
  });

  return (
    <div className="mx-auto max-w-6xl px-8 py-8">
      <header className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold text-ink">Contatos</h1>
          <p className="text-sm text-ink-muted">{allLeads.length} leads cadastrados</p>
        </div>
        <div className="flex gap-3">
          <Link
            href="/contatos/importar"
            className="inline-flex h-10 items-center rounded-lg border border-border-strong bg-white px-4 text-sm font-medium text-ink hover:bg-bg"
          >
            Importar CSV
          </Link>
          <NewLeadButton />
        </div>
      </header>

      <ContactsTable leads={allLeads} />
    </div>
  );
}
