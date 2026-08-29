import { formatPercent } from "@/lib/utils";

interface FunnelStep {
  label: string;
  value: number;
  rate?: number; // conversion rate from previous step
}

export function Funnel({ steps }: { steps: FunnelStep[] }) {
  const rates = steps.map((s) => s.rate).filter((r): r is number => r !== undefined);
  const minRate = rates.length ? Math.min(...rates) : undefined;

  return (
    <div className="font-ledger">
      {steps.map((step, i) => {
        const isWeakest = step.rate !== undefined && step.rate === minRate;
        return (
          <div key={step.label}>
            {i > 0 && (
              <div className="flex items-center gap-3 py-1 pl-1">
                <div className="h-4 w-px border-l border-dashed border-border-strong" />
                <span
                  className={
                    isWeakest
                      ? "text-xs font-semibold text-brick"
                      : "text-xs text-ink-faint"
                  }
                >
                  {formatPercent(step.rate ?? 0)}
                  {isWeakest && " — maior perda"}
                </span>
              </div>
            )}
            <div
              className={`flex items-baseline justify-between border-l-2 py-2 pl-4 pr-2 ${
                isWeakest ? "border-brick" : "border-brand"
              }`}
            >
              <span className="font-sans text-sm font-medium text-ink-muted">
                {step.label}
              </span>
              <span className="text-xl font-semibold tabular-nums text-ink">
                {step.value.toLocaleString("pt-BR")}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
