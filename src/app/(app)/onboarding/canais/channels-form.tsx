"use client";

import { useActionState, useState } from "react";
import { saveChannelsAction } from "@/lib/actions/onboarding";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const OPTIONS = [
  { value: "indicacao", label: "Indicação" },
  { value: "prospeccao_ativa", label: "Prospecção ativa" },
  { value: "trafego_pago", label: "Tráfego pago" },
  { value: "redes_sociais", label: "Redes sociais" },
  { value: "parcerias", label: "Parcerias" },
  { value: "outros", label: "Outros" },
];

export function ChannelsForm() {
  const [state, formAction, pending] = useActionState(saveChannelsAction, null);
  const [selected, setSelected] = useState<string[]>(["indicacao"]);

  function toggle(value: string) {
    setSelected((prev) =>
      prev.includes(value) ? prev.filter((v) => v !== value) : [...prev, value]
    );
  }

  return (
    <form action={formAction} className="space-y-4">
      <div className="space-y-2">
        {OPTIONS.map((opt) => (
          <label
            key={opt.value}
            className={cn(
              "flex cursor-pointer items-center gap-3 rounded-lg border px-3 py-2.5 text-sm font-medium transition-colors",
              selected.includes(opt.value)
                ? "border-brand bg-brand-light text-brand-dark"
                : "border-border-strong bg-white text-ink-muted hover:border-brand/40"
            )}
          >
            <input
              type="checkbox"
              name="channels"
              value={opt.value}
              checked={selected.includes(opt.value)}
              onChange={() => toggle(opt.value)}
              className="h-4 w-4 accent-brand"
            />
            {opt.label}
          </label>
        ))}
      </div>

      {state?.error && <p className="text-sm text-brick">{state.error}</p>}

      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? "Salvando..." : "Continuar"}
      </Button>
    </form>
  );
}
