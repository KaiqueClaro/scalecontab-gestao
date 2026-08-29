"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { STAGE_LABEL, STAGES, SOURCES } from "@/lib/pipeline";
import { formatCurrency } from "@/lib/utils";
import { Search } from "lucide-react";
import type { Lead } from "@/db/schema";

export function ContactsTable({ leads }: { leads: Lead[] }) {
  const [query, setQuery] = useState("");
  const [stageFilter, setStageFilter] = useState("");
  const [sourceFilter, setSourceFilter] = useState("");
  const [overdueOnly, setOverdueOnly] = useState(false);

  const filtered = useMemo(() => {
    return leads.filter((lead) => {
      if (
        query &&
        !`${lead.companyName} ${lead.contactName}`.toLowerCase().includes(query.toLowerCase())
      )
        return false;
      if (stageFilter && lead.pipelineStage !== stageFilter) return false;
      if (sourceFilter && lead.source !== sourceFilter) return false;
      return true;
    });
  }, [leads, query, stageFilter, sourceFilter]);

  return (
    <div>
      <div className="mb-4 flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar empresa ou contato"
            className="h-10 w-full rounded-lg border border-border-strong bg-white pl-9 pr-3 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/15"
          />
        </div>
        <select
          value={stageFilter}
          onChange={(e) => setStageFilter(e.target.value)}
          className="h-10 rounded-lg border border-border-strong bg-white px-3 text-sm outline-none"
        >
          <option value="">Todas as etapas</option>
          {STAGES.map((s) => (
            <option key={s.key} value={s.key}>
              {s.label}
            </option>
          ))}
        </select>
        <select
          value={sourceFilter}
          onChange={(e) => setSourceFilter(e.target.value)}
          className="h-10 rounded-lg border border-border-strong bg-white px-3 text-sm outline-none"
        >
          <option value="">Todas as origens</option>
          {SOURCES.map((s) => (
            <option key={s.key} value={s.key}>
              {s.label}
            </option>
          ))}
        </select>
      </div>

      <div className="overflow-hidden rounded-xl border border-border bg-surface">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-bg text-left text-xs font-medium text-ink-muted">
              <th className="px-4 py-3">Empresa</th>
              <th className="px-4 py-3">Contato</th>
              <th className="px-4 py-3">Etapa</th>
              <th className="px-4 py-3">Próxima ação</th>
              <th className="px-4 py-3 text-right">Valor</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((lead) => (
              <tr key={lead.id} className="border-b border-border last:border-0 hover:bg-bg">
                <td className="px-4 py-3">
                  <Link href={`/lead/${lead.id}`} className="font-medium text-ink hover:text-brand">
                    {lead.companyName}
                  </Link>
                </td>
                <td className="px-4 py-3 text-ink-muted">{lead.contactName}</td>
                <td className="px-4 py-3">
                  <span className="rounded-full bg-brand-light px-2.5 py-1 text-xs font-medium text-brand-dark">
                    {STAGE_LABEL[lead.pipelineStage] ?? lead.pipelineStage}
                  </span>
                </td>
                <td className="px-4 py-3 text-ink-faint">—</td>
                <td className="px-4 py-3 text-right font-ledger text-ink">
                  {lead.potentialMrr ? formatCurrency(lead.potentialMrr) : "—"}
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-ink-faint">
                  Nenhum lead encontrado.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
