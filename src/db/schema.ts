import {
  sqliteTable,
  text,
  integer,
  real,
} from "drizzle-orm/sqlite-core";
import { sql } from "drizzle-orm";

// Helper for cuid-like ids generated at insert time (see src/lib/id.ts)
const id = (name = "id") => text(name).primaryKey();

// ---------- organizations ----------
export const organizations = sqliteTable("organizations", {
  id: id(),
  name: text("name").notNull(),
  plan: text("plan").notNull().default("founder"), // founder | trial
  status: text("status").notNull().default("trial"), // trial | active | canceled
  trialEndsAt: integer("trial_ends_at", { mode: "timestamp" }),
  teamSize: text("team_size"), // "1" | "2-3" | "4-10" | "10+"
  acquisitionChannels: text("acquisition_channels"), // comma-separated
  onboardingCompletedAt: integer("onboarding_completed_at", { mode: "timestamp" }),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
});

// ---------- users ----------
export const users = sqliteTable("users", {
  id: id(),
  organizationId: text("organization_id")
    .notNull()
    .references(() => organizations.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  role: text("role").notNull().default("admin"), // admin | comercial
  status: text("status").notNull().default("active"), // active | inactive
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
});

// ---------- leads ----------
export const PIPELINE_STAGES = [
  "novo_lead",
  "abordado",
  "respondeu",
  "qualificado",
  "reuniao",
  "proposta",
  "ganho",
  "perdido",
] as const;

export const leads = sqliteTable("leads", {
  id: id(),
  organizationId: text("organization_id")
    .notNull()
    .references(() => organizations.id, { onDelete: "cascade" }),
  ownerId: text("owner_id").references(() => users.id, {
    onDelete: "set null",
  }),
  companyName: text("company_name").notNull(),
  contactName: text("contact_name").notNull(),
  phone: text("phone").notNull(),
  email: text("email"),
  segment: text("segment"),
  city: text("city"),
  source: text("source"), // indicacao | prospeccao_ativa | trafego_pago | redes_sociais | parcerias | outros
  potentialMrr: real("potential_mrr"),
  pipelineStage: text("pipeline_stage").notNull().default("novo_lead"),
  status: text("status").notNull().default("open"), // open | won | lost
  notes: text("notes"),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
  updatedAt: integer("updated_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
});

// ---------- activities ----------
export const activities = sqliteTable("activities", {
  id: id(),
  organizationId: text("organization_id")
    .notNull()
    .references(() => organizations.id, { onDelete: "cascade" }),
  leadId: text("lead_id")
    .notNull()
    .references(() => leads.id, { onDelete: "cascade" }),
  userId: text("user_id").references(() => users.id, {
    onDelete: "set null",
  }),
  type: text("type").notNull(), // prospecting | follow_up | meeting | proposal | other
  dueDate: integer("due_date", { mode: "timestamp" }),
  completedAt: integer("completed_at", { mode: "timestamp" }),
  status: text("status").notNull().default("pending"), // pending | done | postponed | not_interested
  notes: text("notes"),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
});

// ---------- lead_history ----------
export const leadHistory = sqliteTable("lead_history", {
  id: id(),
  leadId: text("lead_id")
    .notNull()
    .references(() => leads.id, { onDelete: "cascade" }),
  userId: text("user_id").references(() => users.id, {
    onDelete: "set null",
  }),
  eventType: text("event_type").notNull(), // stage_change | note | activity | won | lost
  oldValue: text("old_value"),
  newValue: text("new_value"),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
});

// ---------- sales ----------
export const sales = sqliteTable("sales", {
  id: id(),
  organizationId: text("organization_id")
    .notNull()
    .references(() => organizations.id, { onDelete: "cascade" }),
  leadId: text("lead_id")
    .notNull()
    .references(() => leads.id, { onDelete: "cascade" }),
  userId: text("user_id").references(() => users.id, {
    onDelete: "set null",
  }),
  monthlyValue: real("monthly_value").notNull(),
  closedAt: integer("closed_at", { mode: "timestamp" }).notNull(),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
});

// ---------- lost_reasons ----------
export const lostReasons = sqliteTable("lost_reasons", {
  id: id(),
  organizationId: text("organization_id")
    .notNull()
    .references(() => organizations.id, { onDelete: "cascade" }),
  leadId: text("lead_id")
    .notNull()
    .references(() => leads.id, { onDelete: "cascade" }),
  reason: text("reason").notNull(), // preco | nao_respondeu | ja_possui_fornecedor | sem_interesse | momento_inadequado | nao_qualificado | concorrente | outro
  notes: text("notes"),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
});

// ---------- scripts ----------
export const scripts = sqliteTable("scripts", {
  id: id(),
  organizationId: text("organization_id")
    .notNull()
    .references(() => organizations.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  category: text("category").notNull(), // prospeccao | follow_up | reuniao | proposta | objecoes
  content: text("content").notNull(),
  whenToUse: text("when_to_use"),
  isDefault: integer("is_default", { mode: "boolean" })
    .notNull()
    .default(false),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
});

// ---------- goals ----------
export const goals = sqliteTable("goals", {
  id: id(),
  organizationId: text("organization_id")
    .notNull()
    .references(() => organizations.id, { onDelete: "cascade" }),
  month: integer("month").notNull(), // 1-12
  year: integer("year").notNull(),
  prospectingGoal: integer("prospecting_goal").notNull().default(0),
  meetingGoal: integer("meeting_goal").notNull().default(0),
  clientGoal: integer("client_goal").notNull().default(0),
  mrrGoal: real("mrr_goal").notNull().default(0),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
});

export type Organization = typeof organizations.$inferSelect;
export type User = typeof users.$inferSelect;
export type Lead = typeof leads.$inferSelect;
export type Activity = typeof activities.$inferSelect;
export type LeadHistory = typeof leadHistory.$inferSelect;
export type Sale = typeof sales.$inferSelect;
export type LostReason = typeof lostReasons.$inferSelect;
export type Script = typeof scripts.$inferSelect;
export type Goal = typeof goals.$inferSelect;
