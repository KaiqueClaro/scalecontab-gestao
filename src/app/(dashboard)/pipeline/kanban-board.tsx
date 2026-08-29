"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { STAGES } from "@/lib/pipeline";
import { moveLeadStageAction } from "@/lib/actions/leads";
import { formatCurrency } from "@/lib/utils";
import { CalendarClock } from "lucide-react";
import type { Lead } from "@/db/schema";

export function KanbanBoard({ byStage }: { byStage: Record<string, Lead[]> }) {
  const [columns, setColumns] = useState(byStage);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  function onDrop(stageKey: string) {
    if (!draggingId) return;

    setColumns((prev) => {
      const next: Record<string, Lead[]> = {};
      let movedLead: Lead | undefined;
      for (const key of Object.keys(prev)) {
        next[key] = prev[key].filter((l) => {
          if (l.id === draggingId) {
            movedLead = l;
            return false;
          }
          return true;
        });
      }
      if (movedLead) {
        next[stageKey] = [{ ...movedLead, pipelineStage: stageKey }, ...(next[stageKey] ?? [])];
      }
      return next;
    });

    const leadId = draggingId;
    setDraggingId(null);
    startTransition(() => {
      moveLeadStageAction(leadId, stageKey);
    });
  }

  return (
    <div className="scroll-thin flex h-full gap-4 overflow-x-auto px-8 py-5">
      {STAGES.map((stage) => {
        const items = columns[stage.key] ?? [];
        const isTerminal = stage.key === "ganho" || stage.key === "perdido";
        return (
          <div
            key={stage.key}
            className="flex h-full w-72 flex-none flex-col rounded-xl border border-border bg-bg"
            onDragOver={(e) => e.preventDefault()}
            onDrop={() => onDrop(stage.key)}
          >
            <div className="flex flex-none items-center justify-between border-b border-border px-3 py-2.5">
              <span className="text-sm font-semibold text-ink">{stage.label}</span>
              <span className="rounded-full bg-border px-2 py-0.5 text-xs font-medium text-ink-muted">
                {items.length}
              </span>
            </div>

            <div className="scroll-thin flex-1 space-y-2 overflow-y-auto p-2">
              {items.map((lead) => (
                <div
                  key={lead.id}
                  draggable={!isTerminal}
                  onDragStart={() => setDraggingId(lead.id)}
                  onDragEnd={() => setDraggingId(null)}
                >
                  <LeadCard lead={lead} />
                </div>
              ))}
              {items.length === 0 && (
                <p className="px-2 py-4 text-center text-xs text-ink-faint">
                  Nenhuma oportunidade
                </p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function LeadCard({ lead }: { lead: Lead }) {
  return (
    <Link
      href={`/lead/${lead.id}`}
      className="block cursor-grab rounded-lg border border-border bg-surface p-3 shadow-sm transition-shadow hover:shadow-md active:cursor-grabbing"
    >
      <p className="text-sm font-semibold text-ink">{lead.companyName}</p>
      <p className="text-xs text-ink-muted">{lead.contactName}</p>
      <div className="mt-2 flex items-center justify-between">
        {lead.potentialMrr ? (
          <span className="font-ledger text-xs font-medium text-brand">
            {formatCurrency(lead.potentialMrr)}/mês
          </span>
        ) : (
          <span />
        )}
      </div>
    </Link>
  );
}
