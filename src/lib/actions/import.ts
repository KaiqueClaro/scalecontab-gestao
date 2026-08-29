"use server";

import { db } from "@/db";
import { leadHistory, leads } from "@/db/schema";
import { newId } from "@/lib/id";
import { requireSession } from "@/lib/session";
import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";

export type ImportResult = {
  imported: number;
  errors: number;
  duplicates: number;
} | { error: string };

function parseCsv(text: string): string[][] {
  // Minimal CSV parser: handles quoted fields and commas/semicolons as delimiter.
  const delimiter = text.split("\n")[0].includes(";") ? ";" : ",";
  return text
    .split(/\r?\n/)
    .filter((line) => line.trim().length > 0)
    .map((line) => {
      const cells: string[] = [];
      let current = "";
      let inQuotes = false;
      for (let i = 0; i < line.length; i++) {
        const char = line[i];
        if (char === '"') {
          inQuotes = !inQuotes;
        } else if (char === delimiter && !inQuotes) {
          cells.push(current.trim());
          current = "";
        } else {
          current += char;
        }
      }
      cells.push(current.trim());
      return cells;
    });
}

export async function importLeadsCsvAction(formData: FormData): Promise<ImportResult> {
  const session = await requireSession();
  const file = formData.get("file") as File | null;
  if (!file) return { error: "Selecione um arquivo CSV." };

  const text = await file.text();
  const rows = parseCsv(text);
  if (rows.length < 2) return { error: "Arquivo vazio ou sem dados." };

  const header = rows[0].map((h) => h.toLowerCase());
  const idx = {
    company: header.findIndex((h) => h.includes("empresa")),
    name: header.findIndex((h) => h.includes("nome") && !h.includes("empresa")),
    phone: header.findIndex((h) => h.includes("whatsapp") || h.includes("telefone") || h.includes("fone")),
    email: header.findIndex((h) => h.includes("mail")),
    segment: header.findIndex((h) => h.includes("segmento")),
    city: header.findIndex((h) => h.includes("cidade")),
  };

  let imported = 0;
  let errors = 0;
  let duplicates = 0;

  const existing = await db.query.leads.findMany({
    where: eq(leads.organizationId, session.user.organizationId),
  });
  const existingPhones = new Set(existing.map((l) => l.phone.replace(/\D/g, "")));

  for (const row of rows.slice(1)) {
    const company = idx.company >= 0 ? row[idx.company] : undefined;
    const name = idx.name >= 0 ? row[idx.name] : undefined;
    const phone = idx.phone >= 0 ? row[idx.phone] : undefined;

    if (!company || !name || !phone) {
      errors++;
      continue;
    }

    const normalizedPhone = phone.replace(/\D/g, "");
    if (existingPhones.has(normalizedPhone)) {
      duplicates++;
      continue;
    }

    const leadId = newId("lead");
    await db.insert(leads).values({
      id: leadId,
      organizationId: session.user.organizationId,
      ownerId: session.user.id,
      companyName: company,
      contactName: name,
      phone,
      email: idx.email >= 0 ? row[idx.email] || undefined : undefined,
      segment: idx.segment >= 0 ? row[idx.segment] || undefined : undefined,
      city: idx.city >= 0 ? row[idx.city] || undefined : undefined,
      source: "outros",
      pipelineStage: "novo_lead",
      status: "open",
    });

    await db.insert(leadHistory).values({
      id: newId("lh"),
      leadId,
      userId: session.user.id,
      eventType: "stage_change",
      oldValue: null,
      newValue: "novo_lead",
    });

    existingPhones.add(normalizedPhone);
    imported++;
  }

  revalidatePath("/contatos");
  revalidatePath("/pipeline");
  revalidatePath("/dashboard");

  return { imported, errors, duplicates };
}
