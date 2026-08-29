"use client";

import { useMemo, useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { completeActivityAction } from "@/lib/actions/leads";
import { ACTIVITY_TYPE_LABEL, whatsappLink } from "@/lib/pipeline";
import { Copy, MessageCircle, Check } from "lucide-react";
import Link from "next/link";

type RoutineItem = {
  activityId: string;
  type: string;
  dueDate: Date | null;
  activityNotes: string | null;
  leadId: string;
  companyName: string;
  contactName: string;
  phone: string;
  pipelineStage: string;
  updatedAt: Date;
};

const SUGGESTED_MESSAGE: Record<string, (name: string) => string> = {
  prospecting: (name) =>
    `Olá, ${name}! Tudo bem? Ajudo escritórios como o seu a estruturar o comercial e ganhar mais clientes com processo. Posso te mandar uma ideia rápida?`,
  follow_up: (name) =>
    `Oi, ${name}! Passando para saber se conseguiu ver a proposta que te enviei. Fico à disposição para qualquer dúvida.`,
  meeting: (name) =>
    `Olá, ${name}! Confirmando nossa reunião. Qualquer imprevisto, me avisa por aqui.`,
  proposal: (name) =>
    `Oi, ${name}! Enviei a proposta comercial. Quer que eu explique algum ponto com mais detalhes?`,
  other: (name) => `Olá, ${name}!`,
};

function daysAgo(date: Date | null) {
  if (!date) return null;
  const diff = Math.floor((Date.now() - date.getTime()) / (1000 * 60 * 60 * 24));
  return diff;
}

export function RoutineRunner({ items: initialItems }: { items: RoutineItem[] }) {
  const [items, setItems] = useState(initialItems);
  const [index, setIndex] = useState(0);
  const [copied, setCopied] = useState(false);
  const [, startTransition] = useTransition();
  const [summary, setSummary] = useState({ done: 0, prospecting: 0, followUp: 0, proposal: 0 });
  const [started, setStarted] = useState(false);

  const current = items[index];

  const suggestedMessage = useMemo(() => {
    if (!current) return "";
    const fn = SUGGESTED_MESSAGE[current.type] ?? SUGGESTED_MESSAGE.other;
    return fn(current.contactName.split(" ")[0]);
  }, [current]);

  function advance(outcome: "done" | "postponed" | "not_interested") {
    if (!current) return;
    startTransition(() => {
      completeActivityAction(current.activityId, outcome);
    });

    if (outcome === "done") {
      setSummary((s) => ({
        done: s.done + 1,
        prospecting: s.prospecting + (current.type === "prospecting" ? 1 : 0),
        followUp: s.followUp + (current.type === "follow_up" ? 1 : 0),
        proposal: s.proposal + (current.type === "proposal" ? 1 : 0),
      }));
    }

    setIndex((i) => i + 1);
    setCopied(false);
  }

  function copyScript() {
    navigator.clipboard.writeText(suggestedMessage).catch(() => {});
    setCopied(true);
  }

  if (!started) {
    return (
      <div className="w-full rounded-xl border border-border bg-surface p-8 text-center">
        <h1 className="font-display text-xl font-semibold text-ink">Sua rotina comercial</h1>
        <p className="mt-2 text-ink-muted">
          Você tem {items.length} {items.length === 1 ? "ação pendente" : "ações pendentes"} hoje.
        </p>
        <Button className="mt-6" size="lg" onClick={() => setStarted(true)} disabled={items.length === 0}>
          Começar
        </Button>
      </div>
    );
  }

  if (!current) {
    return (
      <div className="w-full rounded-xl border border-border bg-surface p-8 text-center">
        <h1 className="font-display text-2xl font-semibold text-ink">Rotina concluída 🎯</h1>
        <p className="mt-4 text-sm font-medium text-ink-muted">Hoje você realizou:</p>
        <div className="mt-3 space-y-1 font-ledger text-ink">
          <p>{summary.done} ações comerciais</p>
          <p>{summary.prospecting} prospecções</p>
          <p>{summary.followUp} follow-ups</p>
          <p>{summary.proposal} acompanhamentos de proposta</p>
        </div>
        <p className="mt-6 text-sm italic text-ink-muted">
          Consistência comercial gera previsibilidade.
        </p>
        <Link href="/dashboard">
          <Button className="mt-6">Voltar ao dashboard</Button>
        </Link>
      </div>
    );
  }

  const overdueDays = daysAgo(current.updatedAt);

  return (
    <div className="w-full rounded-xl border border-border bg-surface p-6">
      <div className="mb-4 text-center text-xs font-medium text-ink-faint">
        {index + 1} de {items.length}
      </div>

      <h2 className="font-display text-lg font-semibold text-ink">{current.companyName}</h2>
      <p className="text-ink-muted">{current.contactName}</p>

      <div className="mt-3 flex flex-wrap gap-2 text-xs text-ink-faint">
        {overdueDays !== null && <span>Último contato: há {overdueDays} dias</span>}
        <span>· Etapa: {current.pipelineStage.replace("_", " ")}</span>
        <span>· Próxima ação: {ACTIVITY_TYPE_LABEL[current.type] ?? current.type}</span>
      </div>

      <div className="mt-5 rounded-lg border border-border bg-bg p-4">
        <p className="mb-2 text-xs font-medium uppercase tracking-wide text-ink-faint">
          Script sugerido
        </p>
        <p className="text-sm text-ink">{suggestedMessage}</p>
        <div className="mt-3 flex gap-2">
          <Button size="sm" variant="secondary" onClick={copyScript}>
            {copied ? <Check size={14} /> : <Copy size={14} />} {copied ? "Copiado" : "Copiar"}
          </Button>
          <a href={whatsappLink(current.phone, suggestedMessage)} target="_blank" rel="noreferrer">
            <Button size="sm" variant="secondary">
              <MessageCircle size={14} className="text-emerald" /> Abrir WhatsApp
            </Button>
          </a>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-3 gap-2">
        <Button variant="secondary" size="sm" onClick={() => advance("postponed")}>
          Adiar
        </Button>
        <Button variant="secondary" size="sm" onClick={() => advance("not_interested")}>
          Sem interesse
        </Button>
        <Button size="sm" onClick={() => advance("done")}>
          Concluído
        </Button>
      </div>
    </div>
  );
}
