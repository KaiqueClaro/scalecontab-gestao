"use server";

import { db } from "@/db";
import { organizations, users, goals, scripts } from "@/db/schema";
import { newId } from "@/lib/id";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { signIn } from "@/lib/auth";
import { redirect } from "next/navigation";
import { DEFAULT_SCRIPTS } from "@/lib/default-scripts";

const signupSchema = z.object({
  officeName: z.string().min(2, "Informe o nome do escritório"),
  userName: z.string().min(2, "Informe seu nome"),
  email: z.string().email("E-mail inválido"),
  password: z.string().min(6, "Senha precisa ter ao menos 6 caracteres"),
});

export type ActionState = { error?: string } | null;

export async function signupAction(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  const parsed = signupSchema.safeParse({
    officeName: formData.get("officeName"),
    userName: formData.get("userName"),
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  const { officeName, userName, email, password } = parsed.data;
  const normalizedEmail = email.toLowerCase().trim();

  const existing = await db.query.users.findFirst({
    where: eq(users.email, normalizedEmail),
  });
  if (existing) {
    return { error: "Já existe uma conta com esse e-mail." };
  }

  const orgId = newId("org");
  const userId = newId("usr");
  const passwordHash = await bcrypt.hash(password, 10);
  const trialEndsAt = new Date();
  trialEndsAt.setDate(trialEndsAt.getDate() + 14);

  await db.insert(organizations).values({
    id: orgId,
    name: officeName,
    plan: "trial",
    status: "trial",
    trialEndsAt,
  });

  await db.insert(users).values({
    id: userId,
    organizationId: orgId,
    name: userName,
    email: normalizedEmail,
    passwordHash,
    role: "admin",
    status: "active",
  });

  // Default empty goal for current month so dashboard has something to read
  const now = new Date();
  await db.insert(goals).values({
    id: newId("goal"),
    organizationId: orgId,
    month: now.getMonth() + 1,
    year: now.getFullYear(),
    prospectingGoal: 0,
    meetingGoal: 0,
    clientGoal: 0,
    mrrGoal: 0,
  });

  // Toda organização nova já começa com a biblioteca de scripts padrão (PRD seção 21)
  await db.insert(scripts).values(
    DEFAULT_SCRIPTS.map((s) => ({
      id: newId("scr"),
      organizationId: orgId,
      name: s.name,
      category: s.category,
      whenToUse: s.whenToUse,
      content: s.content,
      isDefault: true,
    }))
  );

  await signIn("credentials", {
    email: normalizedEmail,
    password,
    redirect: false,
  });

  redirect("/onboarding");
}

const loginSchema = z.object({
  email: z.string().email("E-mail inválido"),
  password: z.string().min(1, "Informe a senha"),
});

export async function loginAction(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  try {
    await signIn("credentials", {
      email: parsed.data.email,
      password: parsed.data.password,
      redirect: false,
    });
  } catch (err: any) {
    return { error: "E-mail ou senha incorretos." };
  }

  redirect("/dashboard");
}
