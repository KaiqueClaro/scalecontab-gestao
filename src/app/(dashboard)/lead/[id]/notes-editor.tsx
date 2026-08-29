"use client";

import { useActionState } from "react";
import { updateLeadNotesAction } from "@/lib/actions/leads";
import { Button } from "@/components/ui/button";

export function NotesEditor({
  leadId,
  initialNotes,
}: {
  leadId: string;
  initialNotes: string;
}) {
  const [state, formAction, pending] = useActionState(updateLeadNotesAction, null);

  return (
    <div>
      <h2 className="mb-3 font-display text-base font-semibold text-ink">Observações</h2>
      <form action={formAction} className="space-y-2">
        <input type="hidden" name="leadId" value={leadId} />
        <textarea
          name="notes"
          defaultValue={initialNotes}
          rows={4}
          placeholder="Anote detalhes importantes sobre esse lead..."
          className="w-full rounded-lg border border-border-strong bg-white p-3 text-sm text-ink outline-none focus:border-brand focus:ring-2 focus:ring-brand/15"
        />
        <div className="flex items-center gap-3">
          <Button type="submit" size="sm" variant="secondary" disabled={pending}>
            {pending ? "Salvando..." : "Salvar observações"}
          </Button>
          {state?.success && <span className="text-xs text-emerald">Salvo</span>}
        </div>
      </form>
    </div>
  );
}
