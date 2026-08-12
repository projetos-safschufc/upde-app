import Link from "next/link";
import { Plus } from "lucide-react";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { usuario, perfil, setor } from "@/db/schema";
import { getSession } from "@/lib/session";
import { Badge, Button, Card, PageHeader, TH } from "@/components/ui";
import { aprovarUsuario, rejeitarUsuario, inativarUsuario } from "./actions";

const badge: Record<string, { kind: string; label: string }> = {
  ativo: { kind: "concluido", label: "Ativo" },
  pendente: { kind: "andamento", label: "Pendente" },
  inativo: { kind: "neutro", label: "Inativo" },
  rejeitado: { kind: "atraso", label: "Rejeitado" },
};

export default async function UsuariosPage({
  searchParams,
}: {
  searchParams: Promise<{ filtro?: string }>;
}) {
  const sessao = await getSession();
  if (sessao?.perfil !== "Administrador") {
    return (
      <>
        <PageHeader title="Usuários" subtitle="Gestão de acessos e aprovação de cadastros" />
        <Card className="p-8 text-muted text-sm">Acesso restrito ao administrador.</Card>
      </>
    );
  }

  const { filtro = "todos" } = await searchParams;

  const q = db
    .select({
      id: usuario.id,
      nome: usuario.nome,
      email: usuario.email,
      status: usuario.status,
      perfil: perfil.nome,
      setor: setor.sigla,
    })
    .from(usuario)
    .leftJoin(perfil, eq(usuario.perfilId, perfil.id))
    .leftJoin(setor, eq(usuario.setorId, setor.id))
    .orderBy(desc(usuario.criadoEm));

  const todos = await q;
  const rows =
    filtro === "pendentes" ? todos.filter((u) => u.status === "pendente")
    : filtro === "ativos" ? todos.filter((u) => u.status === "ativo")
    : todos;
  const pendentes = todos.filter((u) => u.status === "pendente").length;

  const segs = [
    { k: "todos", label: "Todos" },
    { k: "pendentes", label: `Pendentes de aprovação${pendentes ? ` · ${pendentes}` : ""}` },
    { k: "ativos", label: "Ativos" },
  ];

  return (
    <>
      <PageHeader
        title="Usuários"
        subtitle="Gestão de acessos e aprovação de cadastros"
        action={<Button><Plus size={17} /> Novo Usuário</Button>}
      />
      <Card>
        <div className="flex items-center gap-1 p-3.5 border-b border-line/60">
          <div className="inline-flex bg-slate-100 border border-line rounded-lg p-0.5">
            {segs.map((s) => (
              <Link
                key={s.k}
                href={`/usuarios?filtro=${s.k}`}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold ${
                  filtro === s.k ? "bg-surface text-ink shadow-card" : "text-muted"
                }`}
              >
                {s.label}
              </Link>
            ))}
          </div>
        </div>
        <table className="w-full">
          <thead>
            <tr>
              <TH>Nome</TH><TH>E-mail</TH><TH>Perfil</TH><TH>Setor</TH><TH>Status</TH><TH>Ações</TH>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr><td colSpan={6} className="px-[18px] py-10 text-center text-muted text-sm">Nenhum usuário nesta visão.</td></tr>
            ) : (
              rows.map((u) => {
                const b = badge[u.status] ?? badge.inativo;
                return (
                  <tr key={u.id} className="text-[12.5px] border-b border-line/50 last:border-0">
                    <td className="px-[18px] py-3 font-semibold">{u.nome}</td>
                    <td className="px-[18px] py-3 text-muted">{u.email}</td>
                    <td className="px-[18px] py-3">{u.perfil ?? "—"}</td>
                    <td className="px-[18px] py-3 text-muted">{u.setor ?? "—"}</td>
                    <td className="px-[18px] py-3"><Badge kind={b.kind}>{b.label}</Badge></td>
                    <td className="px-[18px] py-3">
                      <div className="flex gap-3 items-center">
                        {u.status === "pendente" && (
                          <>
                            <form action={aprovarUsuario}>
                              <input type="hidden" name="id" value={u.id} />
                              <button className="text-primary font-semibold">Aprovar</button>
                            </form>
                            <form action={rejeitarUsuario}>
                              <input type="hidden" name="id" value={u.id} />
                              <button className="text-muted font-semibold">Rejeitar</button>
                            </form>
                          </>
                        )}
                        {u.status === "ativo" && (
                          <form action={inativarUsuario}>
                            <input type="hidden" name="id" value={u.id} />
                            <button className="text-muted font-semibold">Inativar</button>
                          </form>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </Card>
    </>
  );
}
