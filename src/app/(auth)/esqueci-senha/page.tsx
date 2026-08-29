import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";

export default function ForgotPasswordPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-bg px-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <div className="mb-1 font-display text-2xl font-semibold text-brand">
            ScaleContab
          </div>
        </div>
        <div className="rounded-xl border border-border bg-surface p-6 shadow-sm">
          <h1 className="mb-1 font-display text-lg font-semibold">Recuperar senha</h1>
          <p className="mb-4 text-sm text-ink-muted">
            Informe seu e-mail e enviaremos um link de redefinição.
          </p>
          <form className="space-y-4">
            <div>
              <Label htmlFor="email">E-mail</Label>
              <Input id="email" name="email" type="email" placeholder="voce@escritorio.com.br" required />
            </div>
            <Button type="submit" className="w-full">
              Enviar link
            </Button>
          </form>
          <p className="mt-5 text-center text-sm text-ink-muted">
            <Link href="/login" className="font-medium text-brand hover:text-brand-dark">
              Voltar para o login
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
