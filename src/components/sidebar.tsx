"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  KanbanSquare,
  Users,
  ListChecks,
  FileText,
  Target,
  Settings,
  LogOut,
  ChevronDown,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { signOutAction } from "@/lib/actions/session";

const NAV = [
  { href: "/dashboard", label: "Início", icon: LayoutDashboard },
  { href: "/pipeline", label: "Pipeline", icon: KanbanSquare },
  { href: "/contatos", label: "Contatos", icon: Users },
  { href: "/rotina", label: "Minha Rotina", icon: ListChecks },
  { href: "/scripts", label: "Scripts", icon: FileText },
  { href: "/metas", label: "Metas", icon: Target },
];

export function Sidebar({
  officeName,
  userName,
}: {
  officeName: string;
  userName: string;
}) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <aside className="flex h-screen w-60 flex-none flex-col border-r border-border bg-surface">
      <div className="flex h-16 items-center gap-2 border-b border-border px-5">
        <span className="font-display text-lg font-semibold text-brand">
          ScaleContab
        </span>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-4">
        {NAV.map((item) => {
          const active = pathname.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                active
                  ? "bg-brand-light text-brand-dark"
                  : "text-ink-muted hover:bg-bg hover:text-ink"
              )}
            >
              <Icon size={18} strokeWidth={2} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="relative border-t border-border p-3">
        <button
          onClick={() => setMenuOpen((v) => !v)}
          className="flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left hover:bg-bg"
        >
          <div className="flex h-8 w-8 flex-none items-center justify-center rounded-full bg-brand-light font-display text-sm font-semibold text-brand-dark">
            {userName.charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-ink">{userName}</p>
            <p className="truncate text-xs text-ink-muted">{officeName}</p>
          </div>
          <ChevronDown size={16} className="text-ink-faint" />
        </button>

        {menuOpen && (
          <div className="absolute bottom-16 left-3 right-3 rounded-lg border border-border bg-surface py-1 shadow-md">
            <Link
              href="/configuracoes/escritorio"
              className="flex items-center gap-2 px-3 py-2 text-sm text-ink-muted hover:bg-bg hover:text-ink"
            >
              <Settings size={16} /> Meu Escritório
            </Link>
            <Link
              href="/configuracoes/usuarios"
              className="flex items-center gap-2 px-3 py-2 text-sm text-ink-muted hover:bg-bg hover:text-ink"
            >
              <Users size={16} /> Usuários
            </Link>
            <Link
              href="/configuracoes/assinatura"
              className="flex items-center gap-2 px-3 py-2 text-sm text-ink-muted hover:bg-bg hover:text-ink"
            >
              <Target size={16} /> Assinatura
            </Link>
            <form action={signOutAction}>
              <button
                type="submit"
                className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-brick hover:bg-brick-light"
              >
                <LogOut size={16} /> Sair
              </button>
            </form>
          </div>
        )}
      </div>
    </aside>
  );
}
