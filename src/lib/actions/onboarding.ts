"use server";

import { db } from "@/db";
import { goals } from "@/db/schema";
import { auth } from "@/lib/auth";
import { eq, and } from "drizzle-orm";
import { redirect } from "next/navigation";
import { z } from "zod";

const goalSchema = z.object({
  clientGoal: z.coerce.number().int().min(1),
  ticketAvg: z.coerce.number().min(0),
});

export type ActionState = { error?: string; success?: boolean } | null;

export async function saveGoalAction(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  const session = await auth();
  if (!session?.user?.organizationId) return { error: "Sessão expirada." };

  const parsed = goalSchema.safeParse({
    clientGoal: formData.get("clientGoal"),
    ticketAvg: formData.get("ticketAvg"),
  });
  if (!parsed.success) {
    return { error: "Preencha os campos de meta corretamente." };
  }

  const { clientGoal, ticketAvg } = parsed.data;
  const mrrGoal = clientGoal * ticketAvg;
  const now = new Date();

  const existing = await db.query.goals.findFirst({
    where: and(
      eq(goals.organizationId, session.user.organizationId),
      eq(goals.month, now.getMonth() + 1),
      eq(goals.year, now.getFullYear())
    ),
  });

  if (existing) {
    await db
      .update(goals)
      .set({ clientGoal, mrrGoal })
      .where(eq(goals.id, existing.id));
  }

  redirect("/onboarding/canais");
}

export async function finishOnboardingAction() {
  const session = await auth();
  if (session?.user?.organizationId) {
    const { organizations } = await import("@/db/schema");
    await db
      .update(organizations)
      .set({ onboardingCompletedAt: new Date() })
      .where(eq(organizations.id, session.user.organizationId));
  }
  redirect("/dashboard");
}

const teamSizeSchema = z.object({
  teamSize: z.enum(["1", "2-3", "4-10", "10+"]),
});

export async function saveTeamSizeAction(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  const session = await auth();
  if (!session?.user?.organizationId) return { error: "Sessão expirada." };

  const parsed = teamSizeSchema.safeParse({ teamSize: formData.get("teamSize") });
  if (!parsed.success) return { error: "Selecione uma opção." };

  const { organizations } = await import("@/db/schema");
  await db
    .update(organizations)
    .set({ teamSize: parsed.data.teamSize })
    .where(eq(organizations.id, session.user.organizationId));

  redirect("/onboarding/meta");
}

const fullGoalSchema = z.object({
  clientGoal: z.coerce.number().int().min(0),
  mrrGoal: z.coerce.number().min(0),
  prospectingGoal: z.coerce.number().int().min(0),
  meetingGoal: z.coerce.number().int().min(0),
});

export async function updateGoalsAction(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  const session = await auth();
  if (!session?.user?.organizationId) return { error: "Sessão expirada." };

  const parsed = fullGoalSchema.safeParse({
    clientGoal: formData.get("clientGoal"),
    mrrGoal: formData.get("mrrGoal"),
    prospectingGoal: formData.get("prospectingGoal"),
    meetingGoal: formData.get("meetingGoal"),
  });
  if (!parsed.success) return { error: "Preencha os campos corretamente." };

  const now = new Date();
  const existing = await db.query.goals.findFirst({
    where: and(
      eq(goals.organizationId, session.user.organizationId),
      eq(goals.month, now.getMonth() + 1),
      eq(goals.year, now.getFullYear())
    ),
  });

  if (existing) {
    await db.update(goals).set(parsed.data).where(eq(goals.id, existing.id));
  } else {
    await db.insert(goals).values({
      id: (await import("@/lib/id")).newId("goal"),
      organizationId: session.user.organizationId,
      month: now.getMonth() + 1,
      year: now.getFullYear(),
      ...parsed.data,
    });
  }

  const { revalidatePath } = await import("next/cache");
  revalidatePath("/metas");
  revalidatePath("/dashboard");
  return { success: true };
}

export async function saveChannelsAction(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  const session = await auth();
  if (!session?.user?.organizationId) return { error: "Sessão expirada." };

  const channels = formData.getAll("channels").map(String);
  const { organizations } = await import("@/db/schema");
  await db
    .update(organizations)
    .set({ acquisitionChannels: channels.join(",") })
    .where(eq(organizations.id, session.user.organizationId));

  redirect("/onboarding/pronto");
}
