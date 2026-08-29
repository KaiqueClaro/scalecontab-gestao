"use client";

import { useActionState } from "react";
import Link from "next/link";
import { loginAction } from "@/lib/actions/auth";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";

export default function LoginPage() {
  const [state, formAction, pending] = useActionState(loginAction, null);

  return (
    <div className="flex min-h-screen items-center justify-center bg-bg px-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <div className="mb-1 font-display text-2xl font-semibold text-brand">
            ScaleContab
          </div>
          <p className="text-sm text-ink-muted">Gestão comercial para escritórios contábeis</p>
        </div>

        <div className="rounded-xl border border-border bg-surface p-6 shadow-sm">
          <form action={formAction} className="space-y-4">
            <div>
              <Label htmlFor="email">E-mail</Label>
              <Input id="email" name="email" type="email" placeholder="voce@escritorio.com.br" required />
            </div>
            <div>
              <Label htmlFor="password">Senha</Label>
              <Input id="password" name="password" type="password" placeholder="••••••••" required />
            </div>

            {state?.error && (
              <p className="rounded-md bg-brick-light px-3 py-2 text-sm text-brick">
                {state.error}
              </p>
            )}

            <Button type="submit" className="w-full" disabled={pending}>
              {pending ? "Entrando..." : "Entrar"}
            </Button>
          </form>

          <div className="mt-5 flex items-center justify-between text-sm">
            <Link href="/esqueci-senha" className="text-ink-muted hover:text-brand">
              Esqueci minha senha
            </Link>
            <Link href="/signup" className="font-medium text-brand hover:text-brand-dark">
              Criar conta
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
