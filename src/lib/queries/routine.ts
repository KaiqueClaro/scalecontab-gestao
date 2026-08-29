import { db } from "@/db";
import { activities, leads } from "@/db/schema";
import { and, eq, isNull, or, lte } from "drizzle-orm";

export async function getRoutineItems(organizationId: string) {
  const endOfToday = new Date();
  endOfToday.setHours(23, 59, 59, 999);

  const rows = await db
    .select({
      activityId: activities.id,
      type: activities.type,
      dueDate: activities.dueDate,
      activityNotes: activities.notes,
      leadId: leads.id,
      companyName: leads.companyName,
      contactName: leads.contactName,
      phone: leads.phone,
      pipelineStage: leads.pipelineStage,
      updatedAt: leads.updatedAt,
    })
    .from(activities)
    .innerJoin(leads, eq(leads.id, activities.leadId))
    .where(
      and(
        eq(leads.organizationId, organizationId),
        eq(activities.status, "pending"),
        or(lte(activities.dueDate, endOfToday), isNull(activities.dueDate))
      )
    );

  // Overdue first, then by due date
  return rows.sort((a, b) => {
    const ta = a.dueDate ? a.dueDate.getTime() : 0;
    const tb = b.dueDate ? b.dueDate.getTime() : 0;
    return ta - tb;
  });
}

export async function getCompletedTodayCount(organizationId: string) {
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  const rows = await db
    .select({
      id: activities.id,
      type: activities.type,
      status: activities.status,
      completedAt: activities.completedAt,
    })
    .from(activities)
    .innerJoin(leads, eq(leads.id, activities.leadId))
    .where(and(eq(leads.organizationId, organizationId)));

  const doneToday = rows.filter(
    (r) => r.completedAt && r.completedAt.getTime() >= startOfToday.getTime()
  );

  return {
    total: doneToday.length,
    prospecting: doneToday.filter((r) => r.type === "prospecting").length,
    followUp: doneToday.filter((r) => r.type === "follow_up").length,
    proposal: doneToday.filter((r) => r.type === "proposal").length,
  };
}
