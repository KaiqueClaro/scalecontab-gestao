"use client";

import { useActionState, useEffect, useState } from "react";
import { Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { createScriptAction } from "@/lib/actions/scripts";

const CATEGORIES = [
  { value: "prospeccao", label: "Prospecção" },
  { value: "follow_up", label: "Follow-up" },
  { value: "reuniao", label: "Reunião" },
  { value: "proposta", label: "Proposta" },
  { value: "objecoes", label: "Objeções" },
];

export function NewScriptButton() {
  const [open, setOpen] = useState(false);
  const [state, formAction, pending] = useActionState(createScriptAction, null);

  useEffect(() => {
    if (state?.success) setOpen(false);
  }, [state]);

  return (
    <>
      <Button onClick={() => setOpen(true)}>
        <Plus size={16} /> Novo script
      </Button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 px-4">
          <div className="w-full max-w-md rounded-xl bg-surface p-6 shadow-lg">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold text-ink">Novo script</h2>
              <button onClick={() => setOpen(false)} className="text-ink-faint hover:text-ink">
                <X size={20} />
              </button>
            </div>
            <form action={formAction} className="space-y-3">
              <div>
                <Label htmlFor="name">Nome</Label>
                <Input id="name" name="name" required />
              </div>
              <div>
                <Label htmlFor="category">Categoria</Label>
                <select
                  id="category"
                  name="category"
                  className="h-10 w-full rounded-lg border border-border-strong bg-white px-3 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/15"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c.value} value={c.value}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <Label htmlFor="whenToUse">Quando utilizar</Label>
                <Input id="whenToUse" name="whenToUse" />
              </div>
              <div>
                <Label htmlFor="content">Mensagem</Label>
                <textarea
                  id="content"
                  name="content"
                  rows={4}
                  required
                  className="w-full rounded-lg border border-border-strong bg-white p-3 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/15"
                />
              </div>
              {state?.error && <p className="text-sm text-brick">{state.error}</p>}
              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="secondary" onClick={() => setOpen(false)}>
                  Cancelar
                </Button>
                <Button type="submit" disabled={pending}>
                  {pending ? "Salvando..." : "Salvar script"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
