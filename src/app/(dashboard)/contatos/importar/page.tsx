import { requireSession } from "@/lib/session";
import { ImportForm } from "./import-form";

export default async function ImportPage() {
  await requireSession();

  return (
    <div className="mx-auto max-w-lg px-8 py-8">
      <h1 className="mb-1 font-display text-2xl font-semibold text-ink">Importar leads</h1>
      <p className="mb-6 text-sm text-ink-muted">
        Envie um CSV com as colunas: Empresa, Nome, WhatsApp, E-mail, Segmento, Cidade.
      </p>
      <ImportForm />
    </div>
  );
}
