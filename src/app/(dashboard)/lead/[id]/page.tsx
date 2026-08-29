import { requireSession } from "@/lib/session";
import { db } from "@/db";
import { activities, leadHistory, leads } from "@/db/schema";
import { and, eq, desc } from "drizzle-orm";
import { notFound } from "next/navigation";
import { formatCurrency } from "@/lib/utils";
import { STAGE_LABEL, whatsappLink } from "@/lib/pipeline";
import { MessageCircle } from "lucide-react";
import { StageSelect } from "./stage-select";
import { LeadActions } from "./lead-actions";
import { NotesEditor } from "./notes-editor";

export default async function LeadPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await requireSession();

  const lead = await db.query.leads.findFirst({
    where: and(eq(leads.id, id), eq(leads.organizationId, session.user.organizationId)),
  });
  if (!lead) notFound();

  const history = await db.query.leadHistory.findMany({
    where: eq(leadHistory.leadId, id),
    orderBy: [desc(leadHistory.createdAt)],
  });

  const pendingActivities = await db.query.activities.findMany({
    where: and(eq(activities.leadId, id), eq(activities.status, "pending")),
    orderBy: (a, { asc }) => [asc(a.dueDate)],
  });

  return (
    <div className="mx-auto max-w-3xl px-8 py-8">
      <div className="mb-6 flex items-start justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold text-ink">{lead.companyName}</h1>
          <p className="text-ink-muted">{lead.contactName}</p>
        </div>
        {lead.potentialMrr ? (
          <p className="font-ledger text-lg font-semibold text-brand">
            {formatCurrency(lead.potentialMrr)}
            <span className="text-sm font-normal text-ink-muted">/mês</span>
          </p>
        ) : null}
      </div>

      <div className="mb-6 grid grid-cols-2 gap-4 rounded-xl border border-border bg-surface p-4 text-sm sm:grid-cols-4">
        <Info label="WhatsApp" value={lead.phone} />
        <Info label="E-mail" value={lead.email || "—"} />
        <Info label="Segmento" value={lead.segment || "—"} />
        <Info label="Cidade" value={lead.city || "—"} />
      </div>

      <div className="mb-6 flex flex-wrap items-center gap-3">
        <StageSelect leadId={lead.id} currentStage={lead.pipelineStage} />
        <a
          href={whatsappLink(lead.phone)}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2 rounded-lg border border-border-strong bg-white px-4 py-2 text-sm font-medium text-ink hover:bg-bg"
        >
          <MessageCircle size={16} className="text-emerald" /> Abrir WhatsApp
        </a>
      </div>

      <LeadActions lead={lead} pendingActivities={pendingActivities} />

      <div className="mt-8">
        <NotesEditor leadId={lead.id} initialNotes={lead.notes ?? ""} />
      </div>

      <div className="mt-8">
        <h2 className="mb-3 font-display text-base font-semibold text-ink">Histórico</h2>
        <ol className="space-y-2 border-l border-border pl-4">
          {history.map((h) => (
            <li key={h.id} className="text-sm text-ink-muted">
              <span className="font-ledger text-xs text-ink-faint">
                {h.createdAt.toLocaleDateString("pt-BR")}
              </span>{" "}
              — {describeEvent(h.eventType, h.newValue)}
            </li>
          ))}
          {history.length === 0 && (
            <li className="text-sm text-ink-faint">Sem eventos registrados ainda.</li>
          )}
        </ol>
      </div>
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs font-medium text-ink-faint">{label}</p>
      <p className="text-ink">{value}</p>
    </div>
  );
}

function describeEvent(eventType: string, newValue: string | null) {
  if (eventType === "won") return "Marcado como ganho 🎉";
  if (eventType === "lost") return "Marcado como perdido";
  if (eventType === "stage_change") return `Etapa alterada para ${STAGE_LABEL[newValue ?? ""] ?? newValue}`;
  return newValue ?? eventType;
}
