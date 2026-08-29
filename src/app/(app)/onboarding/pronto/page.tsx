import { OnboardingShell } from "../../onboarding-shell";
import { finishOnboardingAction } from "@/lib/actions/onboarding";
import { Button } from "@/components/ui/button";

export default function OnboardingStep4() {
  return (
    <OnboardingShell step={4} total={4} title="Tudo pronto.">
      <div className="space-y-6 text-center">
        <p className="text-sm text-ink-muted">Sua operação comercial começa agora.</p>
        <form action={finishOnboardingAction}>
          <Button type="submit" className="w-full" size="lg">
            Ir para meu dashboard
          </Button>
        </form>
      </div>
    </OnboardingShell>
  );
}
