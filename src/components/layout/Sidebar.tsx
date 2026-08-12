"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard, FileText, ArrowLeftRight, BarChart3, Users, Settings,
} from "lucide-react";

const items = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/processos", label: "Processos", icon: FileText },
  { href: "/acompanhamentos", label: "Acompanhamentos", icon: ArrowLeftRight },
  { href: "/relatorios", label: "Relatórios", icon: BarChart3 },
  { href: "/usuarios", label: "Usuários", icon: Users, adminOnly: true },
  { href: "/configuracao", label: "Configuração", icon: Settings, adminOnly: true },
];

export function Sidebar({ perfil }: { perfil: string }) {
  const pathname = usePathname();
  const visiveis = items.filter((i) => !i.adminOnly || perfil === "Administrador");
  return (
    <aside className="w-60 flex-none bg-surface border-r border-line flex flex-col p-4">
      <div className="flex items-center gap-2.5 px-2 pt-2 pb-4">
        <div className="w-[34px] h-[34px] rounded-[9px] bg-primary text-white flex items-center justify-center">
          <FileText size={19} />
        </div>
        <div className="leading-tight">
          <b className="block text-sm text-ink">Aquisições</b>
          <span className="text-[10.5px] text-muted">CHUFC</span>
        </div>
      </div>
      <nav className="flex flex-col gap-0.5 mt-1">
        {visiveis.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(href + "/");
          return (
            <Link key={href} href={href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg font-medium text-[13px] ${
                active ? "bg-primary-soft text-primary font-semibold" : "text-muted hover:bg-slate-100 hover:text-ink"
              }`}>
              <Icon size={19} /><span>{label}</span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
