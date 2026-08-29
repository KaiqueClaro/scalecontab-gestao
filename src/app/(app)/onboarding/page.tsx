import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { TeamSizeForm } from "./team-size-form";
import { OnboardingShell } from "../onboarding-shell";

export default async function OnboardingStep1() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  return (
    <OnboardingShell step={1} total={4} title="Vamos configurar seu comercial">
      <TeamSizeForm />
    </OnboardingShell>
  );
}
