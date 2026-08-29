"use client";

import { useActionState, useEffect, useState } from "react";
import { Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { createLeadAction } from "@/lib/actions/leads";
import { SOURCES } from "@/lib/pipeline";

export function NewLeadButton() {
  const [open, setOpen] = useState(false);
  const [state, formAction, pending] = useActionState(createLeadAction, null);

  useEffect(() => {
    if (state?.success) setOpen(false);
  }, [state]);

  return (
    <>
      <Button onClick={() => setOpen(true)}>
        <Plus size={16} /> Novo lead
      </Button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 px-4">
          <div className="w-full max-w-md rounded-xl bg-surface p-6 shadow-lg">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold text-ink">Novo lead</h2>
              <button onClick={() => setOpen(false)} className="text-ink-faint hover:text-ink">
                <X size={20} />
              </button>
            </div>

            <form action={formAction} className="space-y-3">
              <div>
                <Label htmlFor="companyName">Empresa</Label>
                <Input id="companyName" name="companyName" required />
              </div>
              <div>
                <Label htmlFor="contactName">Nome do contato</Label>
                <Input id="contactName" name="contactName" required />
              </div>
              <div>
                <Label htmlFor="phone">WhatsApp</Label>
                <Input id="phone" name="phone" placeholder="(41) 99999-9999" required />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label htmlFor="email">E-mail</Label>
                  <Input id="email" name="email" type="email" />
                </div>
                <div>
                  <Label htmlFor="segment">Segmento</Label>
                  <Input id="segment" name="segment" placeholder="Clínicas, e-commerce..." />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label htmlFor="city">Cidade</Label>
                  <Input id="city" name="city" />
                </div>
                <div>
                  <Label htmlFor="potentialMrr">Valor mensal potencial</Label>
                  <Input id="potentialMrr" name="potentialMrr" type="number" step="0.01" placeholder="850" />
                </div>
              </div>
              <div>
                <Label htmlFor="source">Origem</Label>
                <select
                  id="source"
                  name="source"
                  className="h-10 w-full rounded-lg border border-border-strong bg-white px-3 text-sm text-ink outline-none focus:border-brand focus:ring-2 focus:ring-brand/15"
                >
                  <option value="">Selecione</option>
                  {SOURCES.map((s) => (
                    <option key={s.key} value={s.key}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </div>

              {state?.error && <p className="text-sm text-brick">{state.error}</p>}

              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="secondary" onClick={() => setOpen(false)}>
                  Cancelar
                </Button>
                <Button type="submit" disabled={pending}>
                  {pending ? "Salvando..." : "Adicionar lead"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
