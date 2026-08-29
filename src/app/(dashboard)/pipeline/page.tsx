import { requireSession } from "@/lib/session";
import { db } from "@/db";
import { leads } from "@/db/schema";
import { eq, ne } from "drizzle-orm";
import { STAGES } from "@/lib/pipeline";
import { KanbanBoard } from "./kanban-board";
import { NewLeadButton } from "./new-lead-button";

export default async function PipelinePage() {
  const session = await requireSession();

  const allLeads = await db.query.leads.findMany({
    where: eq(leads.organizationId, session.user.organizationId),
    orderBy: (l, { desc }) => [desc(l.updatedAt)],
  });

  const byStage: Record<string, typeof allLeads> = {};
  for (const stage of STAGES) byStage[stage.key] = [];
  for (const lead of allLeads) {
    if (!byStage[lead.pipelineStage]) byStage[lead.pipelineStage] = [];
    byStage[lead.pipelineStage].push(lead);
  }

  return (
    <div className="flex h-screen flex-col">
      <header className="flex flex-none items-center justify-between border-b border-border bg-surface px-8 py-5">
        <div>
          <h1 className="font-display text-xl font-semibold text-ink">Pipeline</h1>
          <p className="text-sm text-ink-muted">{allLeads.length} oportunidades</p>
        </div>
        <NewLeadButton />
      </header>

      <div className="flex-1 overflow-hidden">
        <KanbanBoard byStage={byStage} />
      </div>
    </div>
  );
}
