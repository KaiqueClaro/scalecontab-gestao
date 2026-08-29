import { requireSession } from "@/lib/session";
import { getFunnelMetrics, getMonthlyGoal, getTodayActions } from "@/lib/queries/metrics";
import { formatCurrency, formatPercent } from "@/lib/utils";
import { Funnel } from "@/components/funnel";
import { ProgressBar } from "@/components/progress-bar";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

const MONTHS = [
  "janeiro", "fevereiro", "março", "abril", "maio", "junho",
  "julho", "agosto", "setembro", "outubro", "novembro", "dezembro",
];

export default async function DashboardPage() {
  const session = await requireSession();
  const orgId = session.user.organizationId;
  const now = new Date();

  const [funnel, goal, today] = await Promise.all([
    getFunnelMetrics(orgId, now),
    getMonthlyGoal(orgId, now),
    getTodayActions(orgId),
  ]);

  const clientsWon = funnel.clientes;
  const clientPct = goal.clientGoal ? (clientsWon / goal.clientGoal) * 100 : 0;
  const mrrPct = goal.mrrGoal ? (funnel.novoMrr / goal.mrrGoal) * 100 : 0;

  return (
    <div className="mx-auto max-w-6xl px-8 py-8">
      <header className="mb-8">
        <h1 className="font-display text-2xl font-semibold text-ink">
          Bom dia, {session.user.name?.split(" ")[0] ?? ""}.
        </h1>
        <p className="text-sm text-ink-muted">
          Sua operação comercial em {MONTHS[now.getMonth()]}
        </p>
      </header>

      {/* BLOCO 1 — ROTINA DE HOJE */}
      <section className="mb-6 rounded-xl border border-brand/25 bg-brand-light p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="font-display text-lg font-semibold text-brand-dark">
              Você tem {today.total} {today.total === 1 ? "ação" : "ações"} para hoje
            </p>
            <p className="mt-1 text-sm text-brand-dark/80">
              {today.prospecting} novos contatos · {today.followUp} follow-ups ·{" "}
              {today.proposal} propostas para acompanhar
            </p>
          </div>
          <Link
            href="/rotina"
            className="inline-flex items-center gap-2 rounded-lg bg-brand px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-dark"
          >
            Iniciar minha rotina <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      {/* BLOCO 2 — RESULTADOS */}
      <section className="mb-6 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
        <MetricCard label="Prospecções" value={funnel.prospeccoes} sub={`Meta: ${goal.prospectingGoal}`} />
        <MetricCard label="Respostas" value={funnel.respostas} sub={`Taxa: ${formatPercent(funnel.taxaRespostas)}`} />
        <MetricCard label="Reuniões" value={funnel.reunioes} sub={`Taxa: ${formatPercent(funnel.taxaReunioes)}`} />
        <MetricCard label="Propostas" value={funnel.propostas} sub={`Taxa: ${formatPercent(funnel.taxaPropostas)}`} />
        <MetricCard label="Clientes" value={funnel.clientes} sub={`Conversão: ${formatPercent(funnel.taxaClientes)}`} />
        <MetricCard label="Novo MRR" value={formatCurrency(funnel.novoMrr)} sub={`Meta: ${formatCurrency(goal.mrrGoal)}`} isCurrency />
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* FUNIL */}
        <div className="rounded-xl border border-border bg-surface p-6 lg:col-span-2">
          <h2 className="mb-4 font-display text-base font-semibold text-ink">
            Funil de conversão
          </h2>
          <Funnel
            steps={[
              { label: "Prospecções", value: funnel.prospeccoes },
              { label: "Respostas", value: funnel.respostas, rate: funnel.taxaRespostas },
              { label: "Reuniões", value: funnel.reunioes, rate: funnel.taxaReunioes },
              { label: "Propostas", value: funnel.propostas, rate: funnel.taxaPropostas },
              { label: "Clientes", value: funnel.clientes, rate: funnel.taxaClientes },
            ]}
          />
        </div>

        {/* META MENSAL */}
        <div className="rounded-xl border border-border bg-surface p-6">
          <h2 className="mb-4 font-display text-base font-semibold text-ink">
            Meta de {MONTHS[now.getMonth()]}
          </h2>

          <div className="mb-5">
            <div className="mb-1.5 flex items-baseline justify-between">
              <span className="text-sm text-ink-muted">Novos clientes</span>
              <span className="font-ledger text-sm font-medium text-ink">
                {clientsWon} / {goal.clientGoal}
              </span>
            </div>
            <ProgressBar value={clientsWon} max={goal.clientGoal} />
            <p className="mt-1 text-right text-xs text-ink-faint">
              {formatPercent(clientPct)}
            </p>
          </div>

          <div>
            <div className="mb-1.5 flex items-baseline justify-between">
              <span className="text-sm text-ink-muted">Novo MRR</span>
              <span className="font-ledger text-sm font-medium text-ink">
                {formatCurrency(funnel.novoMrr)} / {formatCurrency(goal.mrrGoal)}
              </span>
            </div>
            <ProgressBar value={funnel.novoMrr} max={goal.mrrGoal} color="bg-emerald" />
            <p className="mt-1 text-right text-xs text-ink-faint">
              {formatPercent(mrrPct)}
            </p>
          </div>

          <Link
            href="/metas"
            className="mt-5 block text-center text-sm font-medium text-brand hover:text-brand-dark"
          >
            Ajustar metas
          </Link>
        </div>
      </div>
    </div>
  );
}

function MetricCard({
  label,
  value,
  sub,
  isCurrency,
}: {
  label: string;
  value: string | number;
  sub: string;
  isCurrency?: boolean;
}) {
  return (
    <div className="rounded-xl border border-border bg-surface p-4">
      <p className="text-xs font-medium text-ink-muted">{label}</p>
      <p className={`font-ledger font-semibold text-ink ${isCurrency ? "text-lg" : "text-2xl"}`}>
        {value}
      </p>
      <p className="text-xs text-ink-faint">{sub}</p>
    </div>
  );
}
