import { requireSession } from "@/lib/session";
import { getFunnelMetrics, getMonthlyGoal } from "@/lib/queries/metrics";
import { GoalsForm } from "./goals-form";

export default async function MetasPage() {
  const session = await requireSession();
  const now = new Date();
  const [goal, funnel] = await Promise.all([
    getMonthlyGoal(session.user.organizationId, now),
    getFunnelMetrics(session.user.organizationId, now),
  ]);

  return (
    <div className="mx-auto max-w-lg px-8 py-8">
      <h1 className="mb-1 font-display text-2xl font-semibold text-ink">Metas</h1>
      <p className="mb-6 text-sm text-ink-muted">Configure a meta do mês atual</p>

      <GoalsForm goal={goal} progress={funnel} />
    </div>
  );
}
