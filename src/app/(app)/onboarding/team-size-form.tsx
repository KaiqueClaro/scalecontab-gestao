"use client";

import { useActionState, useState } from "react";
import { saveTeamSizeAction } from "@/lib/actions/onboarding";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const OPTIONS = [
  { value: "1", label: "Só eu" },
  { value: "2-3", label: "2 a 3 pessoas" },
  { value: "4-10", label: "4 a 10 pessoas" },
  { value: "10+", label: "Mais de 10 pessoas" },
];

export function TeamSizeForm() {
  const [state, formAction, pending] = useActionState(saveTeamSizeAction, null);
  const [selected, setSelected] = useState<string>("1");

  return (
    <form action={formAction} className="space-y-5">
      <div>
        <p className="mb-3 text-sm font-medium text-ink-muted">
          Quantas pessoas atuam no comercial?
        </p>
        <div className="grid grid-cols-2 gap-2">
          {OPTIONS.map((opt) => (
            <label
              key={opt.value}
              className={cn(
                "cursor-pointer rounded-lg border px-3 py-3 text-center text-sm font-medium transition-colors",
                selected === opt.value
                  ? "border-brand bg-brand-light text-brand-dark"
                  : "border-border-strong bg-white text-ink-muted hover:border-brand/40"
              )}
            >
              <input
                type="radio"
                name="teamSize"
                value={opt.value}
                checked={selected === opt.value}
                onChange={() => setSelected(opt.value)}
                className="sr-only"
              />
              {opt.label}
            </label>
          ))}
        </div>
      </div>

      {state?.error && <p className="text-sm text-brick">{state.error}</p>}

      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? "Salvando..." : "Continuar"}
      </Button>
    </form>
  );
}
