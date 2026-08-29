"use server";

import { db } from "@/db";
import { scripts } from "@/db/schema";
import { newId } from "@/lib/id";
import { requireSession } from "@/lib/session";
import { revalidatePath } from "next/cache";
import { z } from "zod";

export type ActionState = { error?: string; success?: boolean } | null;

const scriptSchema = z.object({
  name: z.string().min(1, "Informe um nome"),
  category: z.string().min(1),
  whenToUse: z.string().optional(),
  content: z.string().min(1, "Escreva a mensagem"),
});

export async function createScriptAction(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  const session = await requireSession();
  const parsed = scriptSchema.safeParse({
    name: formData.get("name"),
    category: formData.get("category"),
    whenToUse: formData.get("whenToUse") || undefined,
    content: formData.get("content"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  await db.insert(scripts).values({
    id: newId("scr"),
    organizationId: session.user.organizationId,
    isDefault: false,
    ...parsed.data,
  });

  revalidatePath("/scripts");
  return { success: true };
}
