import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { OnboardingShell } from "../../onboarding-shell";
import { ChannelsForm } from "./channels-form";

export default async function OnboardingStep3() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  return (
    <OnboardingShell step={3} total={4} title="Como vocês conquistam clientes hoje?">
      <ChannelsForm />
    </OnboardingShell>
  );
}
