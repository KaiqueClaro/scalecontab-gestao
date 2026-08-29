/**
 * Seed script.
 *
 * Uso:
 *   npm run db:seed              -> só popula a biblioteca de scripts padrão
 *                                    para TODAS as organizações existentes
 *   npm run db:seed -- --demo    -> além disso, cria uma organização de
 *                                    demonstração com login pronto para testar
 */
import { db, sqlite } from "../index";
import { organizations, users, leads, goals, scripts, leadHistory, sales } from "../schema";
import { newId } from "@/lib/id";
import { DEFAULT_SCRIPTS } from "@/lib/default-scripts";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";

const STAGE_ORDER = [
  "novo_lead",
  "abordado",
  "respondeu",
  "qualificado",
  "reuniao",
  "proposta",
  "ganho",
  "perdido",
];

async function seedScriptsForOrg(organizationId: string) {
  const existing = await db.query.scripts.findMany({
    where: eq(scripts.organizationId, organizationId),
  });
  if (existing.length > 0) {
    console.log(`  Org ${organizationId} já tem scripts, pulando.`);
    return;
  }

  await db.insert(scripts).values(
    DEFAULT_SCRIPTS.map((s) => ({
      id: newId("scr"),
      organizationId,
      name: s.name,
      category: s.category,
      whenToUse: s.whenToUse,
      content: s.content,
      isDefault: true,
    }))
  );
  console.log(`  ${DEFAULT_SCRIPTS.length} scripts padrão adicionados.`);
}

async function seedDemoOrg() {
  const email = "demo@scalecontab.com.br";
  const existingUser = await db.query.users.findFirst({ where: eq(users.email, email) });
  if (existingUser) {
    console.log("Organização de demonstração já existe. Login: demo@scalecontab.com.br / demo1234");
    return existingUser.organizationId;
  }

  const orgId = newId("org");
  const userId = newId("usr");
  const now = new Date();
  const trialEndsAt = new Date();
  trialEndsAt.setDate(trialEndsAt.getDate() + 14);

  await db.insert(organizations).values({
    id: orgId,
    name: "Contábil Souza & Associados",
    plan: "trial",
    status: "trial",
    trialEndsAt,
    teamSize: "2-3",
    acquisitionChannels: "indicacao,prospeccao_ativa",
    onboardingCompletedAt: now,
  });

  await db.insert(users).values({
    id: userId,
    organizationId: orgId,
    name: "João Souza",
    email,
    passwordHash: await bcrypt.hash("demo1234", 10),
    role: "admin",
    status: "active",
  });

  await db.insert(goals).values({
    id: newId("goal"),
    organizationId: orgId,
    month: now.getMonth() + 1,
    year: now.getFullYear(),
    prospectingGoal: 600,
    meetingGoal: 20,
    clientGoal: 6,
    mrrGoal: 5000,
  });

  const demoLeads = [
    { company: "Clínica MedPrime", contact: "Carlos Eduardo", stage: "proposta", mrr: 850, phone: "41999990001" },
    { company: "Padaria Bom Pão", contact: "Marta Lima", stage: "reuniao", mrr: 450, phone: "41999990002" },
    { company: "AutoPeças Rocha", contact: "Fernando Rocha", stage: "qualificado", mrr: 600, phone: "41999990003" },
    { company: "Studio Bella Hair", contact: "Camila Duarte", stage: "respondeu", mrr: 350, phone: "41999990004" },
    { company: "TechFix Assistência", contact: "Rafael Nunes", stage: "abordado", mrr: 500, phone: "41999990005" },
    { company: "Mercado Vitória", contact: "Sandra Alves", stage: "novo_lead", mrr: 700, phone: "41999990006" },
    { company: "Escola Pequeno Príncipe", contact: "Patrícia Melo", stage: "ganho", mrr: 900, phone: "41999990007" },
    { company: "Distribuidora Norte", contact: "Bruno Castro", stage: "perdido", mrr: 400, phone: "41999990008" },
  ];

  for (const l of demoLeads) {
    const leadId = newId("lead");
    await db.insert(leads).values({
      id: leadId,
      organizationId: orgId,
      ownerId: userId,
      companyName: l.company,
      contactName: l.contact,
      phone: l.phone,
      segment: "Serviços",
      city: "Curitiba",
      source: "indicacao",
      potentialMrr: l.mrr,
      pipelineStage: l.stage,
      status: l.stage === "ganho" ? "won" : l.stage === "perdido" ? "lost" : "open",
    });
    await db.insert(leadHistory).values({
      id: newId("lh"),
      leadId,
      userId,
      eventType: "stage_change",
      oldValue: null,
      newValue: l.stage,
    });

    // Stage history entries so the monthly funnel has something to count
    for (const passedStage of ["abordado", "respondeu", "qualificado", "reuniao", "proposta"]) {
      if (STAGE_ORDER.indexOf(passedStage) <= STAGE_ORDER.indexOf(l.stage) && passedStage !== l.stage) {
        await db.insert(leadHistory).values({
          id: newId("lh"),
          leadId,
          userId,
          eventType: "stage_change",
          oldValue: null,
          newValue: passedStage,
        });
      }
    }

    if (l.stage === "ganho") {
      await db.insert(sales).values({
        id: newId("sale"),
        organizationId: orgId,
        leadId,
        userId,
        monthlyValue: l.mrr,
        closedAt: now,
      });
      await db.insert(leadHistory).values({
        id: newId("lh"),
        leadId,
        userId,
        eventType: "won",
        oldValue: null,
        newValue: "ganho",
      });
    }
  }

  console.log("Organização de demonstração criada!");
  console.log("Login: demo@scalecontab.com.br");
  console.log("Senha: demo1234");

  return orgId;
}

async function seedDemoActivities(organizationId: string, userId: string) {
  const orgLeads = await db.query.leads.findMany({ where: eq(leads.organizationId, organizationId) });
  const today = new Date();

  const pending: { leadCompany: string; type: string }[] = [
    { leadCompany: "Clínica MedPrime", type: "follow_up" },
    { leadCompany: "Padaria Bom Pão", type: "meeting" },
    { leadCompany: "Mercado Vitória", type: "prospecting" },
    { leadCompany: "TechFix Assistência", type: "prospecting" },
  ];

  const { activities } = await import("../schema");
  for (const p of pending) {
    const lead = orgLeads.find((l) => l.companyName === p.leadCompany);
    if (!lead) continue;
    await db.insert(activities).values({
      id: newId("act"),
      organizationId,
      leadId: lead.id,
      userId,
      type: p.type,
      dueDate: today,
      status: "pending",
    });
  }
}

async function main() {
  const isDemo = process.argv.includes("--demo");

  console.log("Populando scripts padrão...");
  const allOrgs = await db.query.organizations.findMany();
  for (const org of allOrgs) {
    await seedScriptsForOrg(org.id);
  }

  if (isDemo) {
    console.log("\nCriando organização de demonstração...");
    const demoOrgId = await seedDemoOrg();
    await seedScriptsForOrg(demoOrgId);
  }

  console.log("\nSeed concluído.");
  sqlite.close();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
