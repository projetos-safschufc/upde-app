import Link from "next/link";
import { db } from "@/db";
import { perfil } from "@/db/schema";
import { Card, EmptyRow, PageHeader, TH } from "@/components/ui";
import { FormularioCadastro, type Campo } from "@/components/form";
import { criarPerfil, atualizarPerfil, excluirPerfil } from "./actions";

export default async function Page({ searchParams }: { searchParams: Promise<{ edit?: string }> }) {
  const { edit } = await searchParams;
  const registros = await db.select().from(perfil).orderBy(perfil.id);
  const emEdicao = edit ? registros.find((r) => String(r.id) === edit) : null;
  const campos: Campo[] = [
    { name: "id", tipo: "hidden", defaultValue: emEdicao?.id },
    { name: "nome", label: "Nome do perfil", required: true, defaultValue: emEdicao?.nome, col: 1 },
    { name: "descricao", label: "Descrição", defaultValue: emEdicao?.descricao ?? "", col: 1 },
  ];
  return (
    <>
      <PageHeader title="Perfis" subtitle="Perfis de acesso ao sistema" />
      <Card className="p-[18px]">
        <FormularioCadastro key={edit ?? "novo"} acao={emEdicao ? atualizarPerfil : criarPerfil} campos={campos} enviarLabel={emEdicao ? "Atualizar" : "Adicionar"} />
      </Card>
      <Card>
        <table className="w-full">
          <thead><tr><TH>Perfil</TH><TH>Descrição</TH><TH>Ações</TH></tr></thead>
          <tbody>
            {registros.length === 0 ? <EmptyRow colSpan={3}>Nenhum perfil cadastrado.</EmptyRow> :
              registros.map((r) => (
                <tr key={r.id} className="text-[12.5px] border-b border-line/50 last:border-0">
                  <td className="px-[18px] py-3 font-semibold">{r.nome}</td>
                  <td className="px-[18px] py-3 text-muted">{r.descricao ?? "—"}</td>
                  <td className="px-[18px] py-3">
                    <div className="flex gap-3 items-center">
                      <Link href={`/configuracao/perfis?edit=${r.id}`} className="text-primary font-semibold">Editar</Link>
                      <form action={excluirPerfil}><input type="hidden" name="id" value={r.id} /><button className="text-muted font-semibold">Excluir</button></form>
                    </div>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </Card>
    </>
  );
}
