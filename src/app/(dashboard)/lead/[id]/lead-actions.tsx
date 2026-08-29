"use client";

import { useActionState, useEffect, useState } from "react";
import { CalendarPlus, Trophy, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import {
  markLostAction,
  markWonAction,
  scheduleActivityAction,
} from "@/lib/actions/leads";
import { ACTIVITY_TYPE_LABEL, LOST_REASONS } from "@/lib/pipeline";
import type { Activity, Lead } from "@/db/schema";

export function LeadActions({
  lead,
  pendingActivities,
}: {
  lead: Lead;
  pendingActivities: Activity[];
}) {
  const [modal, setModal] = useState<"followup" | "won" | "lost" | null>(null);
  const isTerminal = lead.status !== "open";

  return (
    <div>
      {pendingActivities.length > 0 && (
        <div className="mb-4 space-y-2">
          {pendingActivities.map((a) => (
            <div
              key={a.id}
              className="flex items-center justify-between rounded-lg border border-amber/30 bg-amber-light px-3 py-2 text-sm"
            >
              <span className="text-amber">
                📅 {ACTIVITY_TYPE_LABEL[a.type] ?? a.type}
                {a.dueDate && ` — ${a.dueDate.toLocaleDateString("pt-BR")}`}
              </span>
            </div>
          ))}
        </div>
      )}

      {!isTerminal && (
        <div className="flex flex-wrap gap-3">
          <Button variant="secondary" onClick={() => setModal("followup")}>
            <CalendarPlus size={16} /> Agendar follow-up
          </Button>
          <Button variant="secondary" onClick={() => setModal("won")}>
            <Trophy size={16} className="text-emerald" /> Marcar como ganho
          </Button>
          <Button variant="secondary" onClick={() => setModal("lost")}>
            <XCircle size={16} className="text-brick" /> Marcar como perdido
          </Button>
        </div>
      )}

      {modal === "followup" && (
        <FollowupModal leadId={lead.id} onClose={() => setModal(null)} />
      )}
      {modal === "won" && <WonModal leadId={lead.id} onClose={() => setModal(null)} />}
      {modal === "lost" && <LostModal leadId={lead.id} onClose={() => setModal(null)} />}
    </div>
  );
}

function ModalShell({
  title,
  children,
  onClose,
}: {
  title: string;
  children: React.ReactNode;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 px-4">
      <div className="w-full max-w-sm rounded-xl bg-surface p-6 shadow-lg">
        <h2 className="mb-4 font-display text-lg font-semibold text-ink">{title}</h2>
        {children}
        <button
          onClick={onClose}
          className="mt-3 w-full text-center text-sm text-ink-muted hover:text-ink"
        >
          Cancelar
        </button>
      </div>
    </div>
  );
}

function FollowupModal({ leadId, onClose }: { leadId: string; onClose: () => void }) {
  const [state, formAction, pending] = useActionState(scheduleActivityAction, null);

  useEffect(() => {
    if (state?.success) onClose();
  }, [state, onClose]);

  return (
    <ModalShell title="Agendar follow-up" onClose={onClose}>
      <form action={formAction} className="space-y-3">
        <input type="hidden" name="leadId" value={leadId} />
        <div>
          <Label htmlFor="type">Tipo</Label>
          <select
            id="type"
            name="type"
            className="h-10 w-full rounded-lg border border-border-strong bg-white px-3 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/15"
          >
            <option value="follow_up">Follow-up</option>
            <option value="meeting">Reunião</option>
            <option value="proposal">Acompanhar proposta</option>
            <option value="prospecting">Novo contato</option>
            <option value="other">Outro</option>
          </select>
        </div>
        <div>
          <Label htmlFor="dueDate">Data</Label>
          <Input id="dueDate" name="dueDate" type="date" required />
        </div>
        <div>
          <Label htmlFor="notes">Observações</Label>
          <Input id="notes" name="notes" />
        </div>
        {state?.error && <p className="text-sm text-brick">{state.error}</p>}
        <Button type="submit" className="w-full" disabled={pending}>
          {pending ? "Salvando..." : "Agendar"}
        </Button>
      </form>
    </ModalShell>
  );
}

function WonModal({ leadId, onClose }: { leadId: string; onClose: () => void }) {
  const [state, formAction, pending] = useActionState(markWonAction, null);

  return (
    <ModalShell title="Parabéns! 🎉 Novo cliente conquistado" onClose={onClose}>
      <form action={formAction} className="space-y-3">
        <input type="hidden" name="leadId" value={leadId} />
        <div>
          <Label htmlFor="monthlyValue">Valor mensal contratado</Label>
          <Input id="monthlyValue" name="monthlyValue" type="number" step="0.01" required />
        </div>
        <div>
          <Label htmlFor="closedAt">Data de fechamento</Label>
          <Input
            id="closedAt"
            name="closedAt"
            type="date"
            defaultValue={new Date().toISOString().slice(0, 10)}
            required
          />
        </div>
        {state?.error && <p className="text-sm text-brick">{state.error}</p>}
        <Button type="submit" className="w-full" disabled={pending}>
          {pending ? "Registrando..." : "Registrar venda"}
        </Button>
      </form>
    </ModalShell>
  );
}

function LostModal({ leadId, onClose }: { leadId: string; onClose: () => void }) {
  const [state, formAction, pending] = useActionState(markLostAction, null);

  return (
    <ModalShell title="Por que essa oportunidade foi perdida?" onClose={onClose}>
      <form action={formAction} className="space-y-3">
        <input type="hidden" name="leadId" value={leadId} />
        <div>
          <Label htmlFor="reason">Motivo</Label>
          <select
            id="reason"
            name="reason"
            className="h-10 w-full rounded-lg border border-border-strong bg-white px-3 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/15"
          >
            {LOST_REASONS.map((r) => (
              <option key={r.key} value={r.key}>
                {r.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <Label htmlFor="notes">Observações</Label>
          <Input id="notes" name="notes" />
        </div>
        {state?.error && <p className="text-sm text-brick">{state.error}</p>}
        <Button type="submit" variant="danger" className="w-full" disabled={pending}>
          {pending ? "Salvando..." : "Confirmar"}
        </Button>
      </form>
    </ModalShell>
  );
}
