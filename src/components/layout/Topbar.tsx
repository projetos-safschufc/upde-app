import { logout } from "@/app/(auth)/actions";
import type { SessionUser } from "@/lib/session";
import { LogOut } from "lucide-react";

export function Topbar({ user }: { user: SessionUser }) {
  const iniciais = user.nome.split(" ").slice(0, 2).map((p) => p[0]).join("");
  return (
    <header className="h-[58px] flex-none bg-surface border-b border-line flex items-center justify-between px-6">
      <div className="text-sm font-semibold text-ink">
        Sistema de Controle e Acompanhamento de Processos de Aquisição
      </div>
      <div className="flex items-center gap-4 text-xs text-muted">
        <span>{user.nome}</span>
        <div className="w-[30px] h-[30px] rounded-full bg-primary-soft text-primary flex items-center justify-center font-bold text-xs">
          {iniciais}
        </div>
        <form action={logout}>
          <button className="text-muted hover:text-ink" title="Sair"><LogOut size={17} /></button>
        </form>
      </div>
    </header>
  );
}
