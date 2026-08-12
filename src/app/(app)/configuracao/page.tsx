import Link from "next/link";
import { Building2, ListOrdered, Boxes, UserCog, Package, ShieldCheck } from "lucide-react";
import { Card, PageHeader } from "@/components/ui";

const cadastros = [
  { href: "/configuracao/setores", label: "Setores", desc: "Setores e prazos (SLA)", icon: Building2 },
  { href: "/configuracao/fases", label: "Fases", desc: "Etapas do fluxo de aquisição", icon: ListOrdered },
  { href: "/configuracao/objetos", label: "Objetos", desc: "Agrupamentos de materiais", icon: Boxes },
  { href: "/configuracao/itens", label: "Itens", desc: "Materiais e classificação XYZ", icon: Package },
  { href: "/configuracao/controladores", label: "Controladores", desc: "Controladores de aquisição", icon: UserCog },
  { href: "/configuracao/perfis", label: "Perfis", desc: "Perfis de acesso", icon: ShieldCheck },
];

export default function ConfiguracaoPage() {
  return (
    <>
      <PageHeader title="Configuração" subtitle="Cadastros administrativos do sistema" />
      <div className="grid grid-cols-3 gap-4">
        {cadastros.map(({ href, label, desc, icon: Icon }) => (
          <Link key={href} href={href}>
            <Card className="p-[18px] hover:border-primary/40 transition-colors">
              <div className="w-10 h-10 rounded-[10px] bg-primary-soft text-primary flex items-center justify-center mb-3">
                <Icon size={20} />
              </div>
              <div className="font-semibold text-sm">{label}</div>
              <div className="text-muted text-xs mt-1">{desc}</div>
            </Card>
          </Link>
        ))}
      </div>
    </>
  );
}
