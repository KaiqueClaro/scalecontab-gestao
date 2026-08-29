import { requireSession } from "@/lib/session";
import { db } from "@/db";
import { scripts } from "@/db/schema";
import { eq } from "drizzle-orm";
import { ScriptsBoard } from "./scripts-board";
import { NewScriptButton } from "./new-script-button";

const CATEGORY_LABEL: Record<string, string> = {
  prospeccao: "Prospecção",
  follow_up: "Follow-up",
  reuniao: "Reunião",
  proposta: "Proposta",
  objecoes: "Objeções",
};

export default async function ScriptsPage() {
  const session = await requireSession();

  const all = await db.query.scripts.findMany({
    where: eq(scripts.organizationId, session.user.organizationId),
  });

  const byCategory: Record<string, typeof all> = {};
  for (const s of all) {
    if (!byCategory[s.category]) byCategory[s.category] = [];
    byCategory[s.category].push(s);
  }

  return (
    <div className="mx-auto max-w-4xl px-8 py-8">
      <header className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold text-ink">Scripts</h1>
          <p className="text-sm text-ink-muted">Mensagens prontas para cada etapa da venda</p>
        </div>
        <NewScriptButton />
      </header>

      <ScriptsBoard byCategory={byCategory} categoryLabel={CATEGORY_LABEL} />
    </div>
  );
}
