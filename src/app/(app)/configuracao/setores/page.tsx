import Link from "next/link";
import { db } from "@/db";
import { setor } from "@/db/schema";
import { Badge, Card, EmptyRow, PageHeader, TH } from "@/components/ui";
import { FormularioCadastro, type Campo } from "@/components/form";
import { criarSetor, atualizarSetor, excluirSetor } from "./actions";

export default async function Page({ searchParams }: { searchParams: Promise<{ edit?: string }> }) {
  const { edit } = await searchParams;
  const registros = await db.select().from(setor).orderBy(setor.sigla);
  const emEdicao = edit ? registros.find((r) => String(r.id) === edit) : null;
  const campos: Campo[] = [
    { name: "id", tipo: "hidden", defaultValue: emEdicao?.id },
    { name: "sigla", label: "Sigla", required: true, defaultValue: emEdicao?.sigla, col: 1 },
    { name: "nome", label: "Nome", required: true, defaultValue: emEdicao?.nome, col: 1 },
    { name: "slaDias", label: "SLA (dias)", tipo: "number", defaultValue: emEdicao?.slaDias ?? "", col: 1 },
  ];
  return (
    <>
      <PageHeader title="Setores" subtitle="Cadastro de setores e prazos (SLA)" />
      <Card className="p-[18px]">
        <FormularioCadastro key={edit ?? "novo"} acao={emEdicao ? atualizarSetor : criarSetor} campos={campos} enviarLabel={emEdicao ? "Atualizar" : "Adicionar"} />
      </Card>
      <Card>
        <table className="w-full">
          <thead><tr><TH>Sigla</TH><TH>Nome</TH><TH>SLA</TH><TH>Situação</TH><TH>Ações</TH></tr></thead>
          <tbody>
            {registros.length === 0 ? <EmptyRow colSpan={5}>Nenhum setor cadastrado.</EmptyRow> :
              registros.map((r) => (
                <tr key={r.id} className="text-[12.5px] border-b border-line/50 last:border-0">
                  <td className="px-[18px] py-3 font-semibold">{r.sigla}</td>
                  <td className="px-[18px] py-3">{r.nome}</td>
                  <td className="px-[18px] py-3 tabular-nums">{r.slaDias ? `${r.slaDias} dias` : "—"}</td>
                  <td className="px-[18px] py-3"><Badge kind={r.ativo ? "concluido" : "neutro"}>{r.ativo ? "Ativo" : "Inativo"}</Badge></td>
                  <td className="px-[18px] py-3">
                    <div className="flex gap-3 items-center">
                      <Link href={`/configuracao/setores?edit=${r.id}`} className="text-primary font-semibold">Editar</Link>
                      <form action={excluirSetor}><input type="hidden" name="id" value={r.id} /><button className="text-muted font-semibold">Excluir</button></form>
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
