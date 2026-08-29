"use client";

import { useActionState } from "react";
import { updateGoalsAction } from "@/lib/actions/onboarding";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { ProgressBar } from "@/components/progress-bar";
import { formatCurrency, formatPercent } from "@/lib/utils";
import type { Goal } from "@/db/schema";

export function GoalsForm({
  goal,
  progress,
}: {
  goal: Goal;
  progress: { prospeccoes: number; reunioes: number; clientes: number; novoMrr: number };
}) {
  const [state, formAction, pending] = useActionState(updateGoalsAction, null);

  return (
    <div className="space-y-6">
      <form action={formAction} className="space-y-4 rounded-xl border border-border bg-surface p-5">
        <div>
          <Label htmlFor="clientGoal">Novos clientes</Label>
          <Input id="clientGoal" name="clientGoal" type="number" min={0} defaultValue={goal.clientGoal} />
          <ProgressBar value={progress.clientes} max={goal.clientGoal} />
          <p className="mt-1 text-right text-xs text-ink-faint">
            {progress.clientes} / {goal.clientGoal}
          </p>
        </div>

        <div>
          <Label htmlFor="mrrGoal">Novo MRR (R$)</Label>
          <Input id="mrrGoal" name="mrrGoal" type="number" min={0} step="0.01" defaultValue={goal.mrrGoal} />
          <ProgressBar value={progress.novoMrr} max={goal.mrrGoal} color="bg-emerald" />
          <p className="mt-1 text-right text-xs text-ink-faint">
            {formatCurrency(progress.novoMrr)} / {formatCurrency(goal.mrrGoal)}
          </p>
        </div>

        <div>
          <Label htmlFor="prospectingGoal">Prospecções</Label>
          <Input
            id="prospectingGoal"
            name="prospectingGoal"
            type="number"
            min={0}
            defaultValue={goal.prospectingGoal}
          />
          <ProgressBar value={progress.prospeccoes} max={goal.prospectingGoal} />
          <p className="mt-1 text-right text-xs text-ink-faint">
            {progress.prospeccoes} / {goal.prospectingGoal}
          </p>
        </div>

        <div>
          <Label htmlFor="meetingGoal">Reuniões</Label>
          <Input id="meetingGoal" name="meetingGoal" type="number" min={0} defaultValue={goal.meetingGoal} />
          <ProgressBar value={progress.reunioes} max={goal.meetingGoal} />
          <p className="mt-1 text-right text-xs text-ink-faint">
            {progress.reunioes} / {goal.meetingGoal}
          </p>
        </div>

        {state?.error && <p className="text-sm text-brick">{state.error}</p>}
        {state?.success && <p className="text-sm text-emerald">Metas atualizadas.</p>}

        <Button type="submit" className="w-full" disabled={pending}>
          {pending ? "Salvando..." : "Salvar metas"}
        </Button>
      </form>
    </div>
  );
}
