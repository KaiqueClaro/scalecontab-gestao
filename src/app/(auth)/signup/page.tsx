"use client";

import { useActionState } from "react";
import Link from "next/link";
import { signupAction } from "@/lib/actions/auth";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";

export default function SignupPage() {
  const [state, formAction, pending] = useActionState(signupAction, null);

  return (
    <div className="flex min-h-screen items-center justify-center bg-bg px-4 py-10">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <div className="mb-1 font-display text-2xl font-semibold text-brand">
            ScaleContab
          </div>
          <p className="text-sm text-ink-muted">14 dias grátis, sem cartão de crédito</p>
        </div>

        <div className="rounded-xl border border-border bg-surface p-6 shadow-sm">
          <form action={formAction} className="space-y-4">
            <div>
              <Label htmlFor="officeName">Nome do escritório</Label>
              <Input id="officeName" name="officeName" placeholder="Contábil Souza & Associados" required />
            </div>
            <div>
              <Label htmlFor="userName">Seu nome</Label>
              <Input id="userName" name="userName" placeholder="João Souza" required />
            </div>
            <div>
              <Label htmlFor="email">E-mail</Label>
              <Input id="email" name="email" type="email" placeholder="voce@escritorio.com.br" required />
            </div>
            <div>
              <Label htmlFor="password">Senha</Label>
              <Input id="password" name="password" type="password" placeholder="Mínimo 6 caracteres" required />
            </div>

            {state?.error && (
              <p className="rounded-md bg-brick-light px-3 py-2 text-sm text-brick">
                {state.error}
              </p>
            )}

            <Button type="submit" className="w-full" disabled={pending}>
              {pending ? "Criando conta..." : "Criar conta"}
            </Button>
          </form>

          <p className="mt-5 text-center text-sm text-ink-muted">
            Já tem uma conta?{" "}
            <Link href="/login" className="font-medium text-brand hover:text-brand-dark">
              Entrar
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
