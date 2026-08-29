"use server";

import { db } from "@/db";
import { activities, leadHistory, leads, lostReasons, sales } from "@/db/schema";
import { newId } from "@/lib/id";
import { requireSession } from "@/lib/session";
import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

export type ActionState = { error?: string; success?: boolean } | null;

const leadSchema = z.object({
  companyName: z.string().min(1, "Informe a empresa"),
  contactName: z.string().min(1, "Informe o contato"),
  phone: z.string().min(8, "Informe um WhatsApp válido"),
  email: z.string().email().optional().or(z.literal("")),
  segment: z.string().optional(),
  city: z.string().optional(),
  source: z.string().optional(),
  potentialMrr: z.coerce.number().optional(),
  notes: z.string().optional(),
});

export async function createLeadAction(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  const session = await requireSession();

  const parsed = leadSchema.safeParse({
    companyName: formData.get("companyName"),
    contactName: formData.get("contactName"),
    phone: formData.get("phone"),
    email: formData.get("email") || undefined,
    segment: formData.get("segment") || undefined,
    city: formData.get("city") || undefined,
    source: formData.get("source") || undefined,
    potentialMrr: formData.get("potentialMrr") || undefined,
    notes: formData.get("notes") || undefined,
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  const leadId = newId("lead");
  await db.insert(leads).values({
    id: leadId,
    organizationId: session.user.organizationId,
    ownerId: session.user.id,
    pipelineStage: "novo_lead",
    status: "open",
    ...parsed.data,
    email: parsed.data.email || undefined,
  });

  await db.insert(leadHistory).values({
    id: newId("lh"),
    leadId,
    userId: session.user.id,
    eventType: "stage_change",
    oldValue: null,
    newValue: "novo_lead",
  });

  revalidatePath("/pipeline");
  revalidatePath("/contatos");
  revalidatePath("/dashboard");
  return { success: true };
}

export async function moveLeadStageAction(leadId: string, newStage: string) {
  const session = await requireSession();

  const lead = await db.query.leads.findFirst({
    where: and(eq(leads.id, leadId), eq(leads.organizationId, session.user.organizationId)),
  });
  if (!lead) return { error: "Lead não encontrado." };

  await db
    .update(leads)
    .set({ pipelineStage: newStage, updatedAt: new Date() })
    .where(eq(leads.id, leadId));

  await db.insert(leadHistory).values({
    id: newId("lh"),
    leadId,
    userId: session.user.id,
    eventType: "stage_change",
    oldValue: lead.pipelineStage,
    newValue: newStage,
  });

  revalidatePath("/pipeline");
  revalidatePath("/dashboard");
  revalidatePath(`/lead/${leadId}`);
  return { success: true };
}

const wonSchema = z.object({
  leadId: z.string(),
  monthlyValue: z.coerce.number().positive("Informe um valor válido"),
  closedAt: z.string().min(1),
});

export async function markWonAction(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  const session = await requireSession();
  const parsed = wonSchema.safeParse({
    leadId: formData.get("leadId"),
    monthlyValue: formData.get("monthlyValue"),
    closedAt: formData.get("closedAt"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const { leadId, monthlyValue, closedAt } = parsed.data;

  await db
    .update(leads)
    .set({ pipelineStage: "ganho", status: "won", updatedAt: new Date() })
    .where(eq(leads.id, leadId));

  await db.insert(sales).values({
    id: newId("sale"),
    organizationId: session.user.organizationId,
    leadId,
    userId: session.user.id,
    monthlyValue,
    closedAt: new Date(closedAt),
  });

  await db.insert(leadHistory).values({
    id: newId("lh"),
    leadId,
    userId: session.user.id,
    eventType: "won",
    oldValue: null,
    newValue: "ganho",
  });

  revalidatePath("/pipeline");
  revalidatePath("/dashboard");
  revalidatePath(`/lead/${leadId}`);
  redirect(`/lead/${leadId}`);
}

const lostSchema = z.object({
  leadId: z.string(),
  reason: z.string().min(1, "Selecione um motivo"),
  notes: z.string().optional(),
});

export async function markLostAction(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  const session = await requireSession();
  const parsed = lostSchema.safeParse({
    leadId: formData.get("leadId"),
    reason: formData.get("reason"),
    notes: formData.get("notes") || undefined,
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const { leadId, reason, notes } = parsed.data;

  await db
    .update(leads)
    .set({ pipelineStage: "perdido", status: "lost", updatedAt: new Date() })
    .where(eq(leads.id, leadId));

  await db.insert(lostReasons).values({
    id: newId("lr"),
    organizationId: session.user.organizationId,
    leadId,
    reason,
    notes,
  });

  await db.insert(leadHistory).values({
    id: newId("lh"),
    leadId,
    userId: session.user.id,
    eventType: "lost",
    oldValue: null,
    newValue: "perdido",
  });

  revalidatePath("/pipeline");
  revalidatePath("/dashboard");
  revalidatePath(`/lead/${leadId}`);
  redirect(`/lead/${leadId}`);
}

const activitySchema = z.object({
  leadId: z.string(),
  type: z.string(),
  dueDate: z.string().min(1, "Informe a data"),
  notes: z.string().optional(),
});

export async function scheduleActivityAction(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  const session = await requireSession();
  const parsed = activitySchema.safeParse({
    leadId: formData.get("leadId"),
    type: formData.get("type"),
    dueDate: formData.get("dueDate"),
    notes: formData.get("notes") || undefined,
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  await db.insert(activities).values({
    id: newId("act"),
    organizationId: session.user.organizationId,
    leadId: parsed.data.leadId,
    userId: session.user.id,
    type: parsed.data.type,
    dueDate: new Date(parsed.data.dueDate),
    status: "pending",
    notes: parsed.data.notes,
  });

  revalidatePath(`/lead/${parsed.data.leadId}`);
  revalidatePath("/rotina");
  revalidatePath("/dashboard");
  return { success: true };
}

export async function completeActivityAction(
  activityId: string,
  outcome: "done" | "postponed" | "not_interested"
) {
  const session = await requireSession();
  await db
    .update(activities)
    .set({
      status: outcome,
      completedAt: outcome === "done" ? new Date() : null,
    })
    .where(eq(activities.id, activityId));

  revalidatePath("/rotina");
  revalidatePath("/dashboard");
  return { success: true };
}

const noteSchema = z.object({
  leadId: z.string(),
  notes: z.string(),
});

export async function updateLeadNotesAction(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  const session = await requireSession();
  const parsed = noteSchema.safeParse({
    leadId: formData.get("leadId"),
    notes: formData.get("notes"),
  });
  if (!parsed.success) return { error: "Erro ao salvar." };

  await db
    .update(leads)
    .set({ notes: parsed.data.notes, updatedAt: new Date() })
    .where(eq(leads.id, parsed.data.leadId));

  revalidatePath(`/lead/${parsed.data.leadId}`);
  return { success: true };
}
