import { db } from "@/db";
import {
  activities,
  goals,
  leadHistory,
  leads,
  sales,
} from "@/db/schema";
import { and, eq, gte, lte, sql, isNull, or, lt } from "drizzle-orm";

function monthRange(date = new Date()) {
  const start = new Date(date.getFullYear(), date.getMonth(), 1);
  const end = new Date(date.getFullYear(), date.getMonth() + 1, 1);
  return { start, end };
}

export async function getMonthlyGoal(organizationId: string, date = new Date()) {
  const month = date.getMonth() + 1;
  const year = date.getFullYear();
  const goal = await db.query.goals.findFirst({
    where: and(
      eq(goals.organizationId, organizationId),
      eq(goals.month, month),
      eq(goals.year, year)
    ),
  });
  return (
    goal ?? {
      id: "",
      organizationId,
      month,
      year,
      prospectingGoal: 0,
      meetingGoal: 0,
      clientGoal: 0,
      mrrGoal: 0,
      createdAt: new Date(),
    }
  );
}

export async function getFunnelMetrics(organizationId: string, date = new Date()) {
  const { start, end } = monthRange(date);
  const startTs = Math.floor(start.getTime() / 1000);
  const endTs = Math.floor(end.getTime() / 1000);

  const prospeccoesRow = await db
    .select({ count: sql<number>`count(distinct ${activities.leadId})` })
    .from(activities)
    .innerJoin(leads, eq(leads.id, activities.leadId))
    .where(
      and(
        eq(leads.organizationId, organizationId),
        eq(activities.type, "prospecting"),
        eq(activities.status, "done"),
        gte(activities.completedAt, start),
        lte(activities.completedAt, end)
      )
    );

  const stageCount = async (stage: string) => {
    const row = await db
      .select({ count: sql<number>`count(distinct ${leadHistory.leadId})` })
      .from(leadHistory)
      .innerJoin(leads, eq(leads.id, leadHistory.leadId))
      .where(
        and(
          eq(leads.organizationId, organizationId),
          eq(leadHistory.eventType, "stage_change"),
          eq(leadHistory.newValue, stage),
          gte(leadHistory.createdAt, start),
          lte(leadHistory.createdAt, end)
        )
      );
    return row[0]?.count ?? 0;
  };

  const salesRow = await db
    .select({
      count: sql<number>`count(*)`,
      total: sql<number>`coalesce(sum(${sales.monthlyValue}), 0)`,
    })
    .from(sales)
    .where(
      and(
        eq(sales.organizationId, organizationId),
        gte(sales.closedAt, start),
        lte(sales.closedAt, end)
      )
    );

  const prospeccoes = prospeccoesRow[0]?.count ?? 0;
  const respostas = await stageCount("respondeu");
  const reunioes = await stageCount("reuniao");
  const propostas = await stageCount("proposta");
  const clientes = salesRow[0]?.count ?? 0;
  const novoMrr = salesRow[0]?.total ?? 0;

  return {
    prospeccoes,
    respostas,
    reunioes,
    propostas,
    clientes,
    novoMrr,
    taxaRespostas: prospeccoes ? (respostas / prospeccoes) * 100 : 0,
    taxaReunioes: respostas ? (reunioes / respostas) * 100 : 0,
    taxaPropostas: reunioes ? (propostas / reunioes) * 100 : 0,
    taxaClientes: propostas ? (clientes / propostas) * 100 : 0,
  };
}

export async function getTodayActions(organizationId: string) {
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  const endOfToday = new Date();
  endOfToday.setHours(23, 59, 59, 999);

  const rows = await db
    .select({
      id: activities.id,
      type: activities.type,
      dueDate: activities.dueDate,
      leadId: activities.leadId,
      companyName: leads.companyName,
      contactName: leads.contactName,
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

  const overdue = rows.filter(
    (r) => r.dueDate && r.dueDate.getTime() < startOfToday.getTime()
  );
  const today = rows.filter(
    (r) =>
      !r.dueDate ||
      (r.dueDate.getTime() >= startOfToday.getTime() &&
        r.dueDate.getTime() <= endOfToday.getTime())
  );

  const all = [...overdue, ...today];

  return {
    total: all.length,
    prospecting: all.filter((r) => r.type === "prospecting").length,
    followUp: all.filter((r) => r.type === "follow_up").length,
    proposal: all.filter((r) => r.type === "proposal").length,
    meeting: all.filter((r) => r.type === "meeting").length,
    items: all,
  };
}
