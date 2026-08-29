import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { OnboardingShell } from "../../onboarding-shell";
import { GoalForm } from "./goal-form";

export default async function OnboardingStep2() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  return (
    <OnboardingShell step={2} total={4} title="Qual sua meta?">
      <GoalForm />
    </OnboardingShell>
  );
}
