"use client";

import { useState } from "react";
import { Copy, Check } from "lucide-react";
import type { Script } from "@/db/schema";

export function ScriptsBoard({
  byCategory,
  categoryLabel,
}: {
  byCategory: Record<string, Script[]>;
  categoryLabel: Record<string, string>;
}) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  function copy(script: Script) {
    navigator.clipboard.writeText(script.content).catch(() => {});
    setCopiedId(script.id);
    setTimeout(() => setCopiedId(null), 1500);
  }

  const categories = Object.keys(byCategory);

  if (categories.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-border-strong p-8 text-center text-ink-faint">
        Nenhum script cadastrado ainda. Crie o primeiro ou rode o seed de dados.
      </p>
    );
  }

  return (
    <div className="space-y-8">
      {categories.map((cat) => (
        <div key={cat}>
          <h2 className="mb-3 font-display text-base font-semibold text-ink">
            {categoryLabel[cat] ?? cat}
          </h2>
          <div className="space-y-3">
            {byCategory[cat].map((script) => (
              <div key={script.id} className="rounded-xl border border-border bg-surface p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-medium text-ink">{script.name}</p>
                    {script.whenToUse && (
                      <p className="text-xs text-ink-faint">{script.whenToUse}</p>
                    )}
                  </div>
                  <button
                    onClick={() => copy(script)}
                    className="inline-flex flex-none items-center gap-1.5 rounded-lg border border-border-strong bg-white px-3 py-1.5 text-xs font-medium text-ink hover:bg-bg"
                  >
                    {copiedId === script.id ? <Check size={14} /> : <Copy size={14} />}
                    {copiedId === script.id ? "Copiado" : "Copiar script"}
                  </button>
                </div>
                <p className="mt-2 whitespace-pre-wrap text-sm text-ink-muted">{script.content}</p>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
