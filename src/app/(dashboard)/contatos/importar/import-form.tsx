"use client";

import { useState } from "react";
import { UploadCloud } from "lucide-react";
import { Button } from "@/components/ui/button";
import { importLeadsCsvAction, type ImportResult } from "@/lib/actions/import";
import Link from "next/link";

export function ImportForm() {
  const [result, setResult] = useState<ImportResult | null>(null);
  const [pending, setPending] = useState(false);
  const [fileName, setFileName] = useState("");

  async function handleSubmit(formData: FormData) {
    setPending(true);
    const res = await importLeadsCsvAction(formData);
    setResult(res);
    setPending(false);
  }

  return (
    <div className="rounded-xl border border-border bg-surface p-6">
      <form action={handleSubmit} className="space-y-4">
        <label className="flex cursor-pointer flex-col items-center gap-2 rounded-lg border-2 border-dashed border-border-strong bg-bg px-6 py-10 text-center hover:border-brand/50">
          <UploadCloud size={28} className="text-ink-faint" />
          <span className="text-sm font-medium text-ink">
            {fileName || "Clique para selecionar o arquivo .csv"}
          </span>
          <input
            type="file"
            name="file"
            accept=".csv"
            required
            className="hidden"
            onChange={(e) => setFileName(e.target.files?.[0]?.name ?? "")}
          />
        </label>

        <Button type="submit" className="w-full" disabled={pending}>
          {pending ? "Importando..." : "Importar leads"}
        </Button>
      </form>

      {result && "error" in result && (
        <p className="mt-4 text-sm text-brick">{result.error}</p>
      )}

      {result && "imported" in result && (
        <div className="mt-4 space-y-1 rounded-lg bg-bg p-4 text-sm">
          <p className="text-emerald">Importados: {result.imported}</p>
          <p className="text-brick">Erros: {result.errors}</p>
          <p className="text-ink-muted">Duplicados: {result.duplicates}</p>
          <Link href="/contatos" className="mt-2 inline-block font-medium text-brand hover:text-brand-dark">
            Ver contatos →
          </Link>
        </div>
      )}
    </div>
  );
}
