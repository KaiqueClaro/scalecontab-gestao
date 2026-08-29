import { requireSession } from "@/lib/session";
import { db } from "@/db";
import { organizations } from "@/db/schema";
import { eq } from "drizzle-orm";

export default async function AssinaturaPage() {
  const session = await requireSession();
  const org = await db.query.organizations.findFirst({
    where: eq(organizations.id, session.user.organizationId),
  });

  const trialEndsAt = org?.trialEndsAt;
  const daysLeft = trialEndsAt
    ? Math.max(0, Math.ceil((trialEndsAt.getTime() - Date.now()) / (1000 * 60 * 60 * 24)))
    : null;

  return (
    <div className="mx-auto max-w-lg px-8 py-8">
      <h1 className="mb-6 font-display text-2xl font-semibold text-ink">Assinatura</h1>
      <div className="rounded-xl border border-border bg-surface p-5">
        <p className="text-sm text-ink-muted">Plano atual</p>
        <p className="font-display text-lg font-semibold capitalize text-ink">
          {org?.plan === "founder" ? "Plano fundador — R$79/mês" : "Teste gratuito"}
        </p>

        {org?.status === "trial" && daysLeft !== null && (
          <p className="mt-2 rounded-lg bg-amber-light px-3 py-2 text-sm text-amber">
            {daysLeft > 0
              ? `${daysLeft} dias restantes do seu teste gratuito.`
              : "Seu teste gratuito terminou."}
          </p>
        )}

        <div className="mt-4 rounded-lg bg-bg p-4 text-sm text-ink-muted">
          <p className="font-medium text-ink">Plano fundador</p>
          <p className="mt-1">R$79/mês ou R$790/ano</p>
          <p className="mt-2">Cobrança e upgrade de plano chegam em uma próxima versão.</p>
        </div>
      </div>
    </div>
  );
}
