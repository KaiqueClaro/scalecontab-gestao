"use client";

import { useTransition } from "react";
import { STAGES } from "@/lib/pipeline";
import { moveLeadStageAction } from "@/lib/actions/leads";

export function StageSelect({
  leadId,
  currentStage,
}: {
  leadId: string;
  currentStage: string;
}) {
  const [pending, startTransition] = useTransition();

  return (
    <select
      value={currentStage}
      disabled={pending}
      onChange={(e) =>
        startTransition(() => {
          moveLeadStageAction(leadId, e.target.value);
        })
      }
      className="h-10 rounded-lg border border-border-strong bg-white px-3 text-sm font-medium text-ink outline-none focus:border-brand focus:ring-2 focus:ring-brand/15"
    >
      {STAGES.map((s) => (
        <option key={s.key} value={s.key}>
          {s.label}
        </option>
      ))}
    </select>
  );
}
