"use client";

import { useActionState, useMemo, useState } from "react";
import { saveGoalAction } from "@/lib/actions/onboarding";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { formatCurrency } from "@/lib/utils";

export function GoalForm() {
  const [state, formAction, pending] = useActionState(saveGoalAction, null);
  const [clientGoal, setClientGoal] = useState(6);
  const [ticketAvg, setTicketAvg] = useState(800);

  const mrrGoal = useMemo(
    () => (clientGoal || 0) * (ticketAvg || 0),
    [clientGoal, ticketAvg]
  );

  return (
    <form action={formAction} className="space-y-4">
      <div>
        <Label htmlFor="clientGoal">
          Quantos novos clientes você quer conquistar por mês?
        </Label>
        <Input
          id="clientGoal"
          name="clientGoal"
          type="number"
          min={1}
          value={clientGoal}
          onChange={(e) => setClientGoal(Number(e.target.value))}
          required
        />
      </div>

      <div>
        <Label htmlFor="ticketAvg">Qual o ticket médio mensal dos seus contratos?</Label>
        <Input
          id="ticketAvg"
          name="ticketAvg"
          type="number"
          min={0}
          step="0.01"
          value={ticketAvg}
          onChange={(e) => setTicketAvg(Number(e.target.value))}
          required
        />
      </div>

      <div className="rounded-lg border border-brand/25 bg-brand-light px-4 py-3">
        <p className="text-xs font-medium uppercase tracking-wide text-brand-dark/70">
          Meta de novo MRR
        </p>
        <p className="font-ledger text-2xl font-semibold text-brand-dark">
          {formatCurrency(mrrGoal)}
          <span className="text-sm font-normal text-brand-dark/70">/mês</span>
        </p>
      </div>

      {state?.error && <p className="text-sm text-brick">{state.error}</p>}

      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? "Salvando..." : "Continuar"}
      </Button>
    </form>
  );
}
