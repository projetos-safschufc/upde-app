import Link from "next/link";
import { db } from "@/db";
import { fase } from "@/db/schema";
import { Card, EmptyRow, PageHeader, TH } from "@/components/ui";
import { FormularioCadastro, type Campo } from "@/components/form";
import { criarFase, atualizarFase, excluirFase } from "./actions";

export default async function Page({ searchParams }: { searchParams: Promise<{ edit?: string }> }) {
  const { edit } = await searchParams;
  const registros = await db.select().from(fase).orderBy(fase.ordem);
  const emEdicao = edit ? registros.find((r) => String(r.id) === edit) : null;
  const campos: Campo[] = [
    { name: "id", tipo: "hidden", defaultValue: emEdicao?.id },
    { name: "nome", label: "Nome da fase", required: true, defaultValue: emEdicao?.nome, col: 1 },
    { name: "ordem", label: "Ordem", tipo: "number", required: true, defaultValue: emEdicao?.ordem, col: 1 },
  ];
  return (
    <>
      <PageHeader title="Fases" subtitle="Etapas do fluxo de aquisição" />
      <Card className="p-[18px]">
        <FormularioCadastro key={edit ?? "novo"} acao={emEdicao ? atualizarFase : criarFase} campos={campos} enviarLabel={emEdicao ? "Atualizar" : "Adicionar"} />
      </Card>
      <Card>
        <table className="w-full">
          <thead><tr><TH>Ordem</TH><TH>Fase</TH><TH>Ações</TH></tr></thead>
          <tbody>
            {registros.length === 0 ? <EmptyRow colSpan={3}>Nenhuma fase cadastrada.</EmptyRow> :
              registros.map((r) => (
                <tr key={r.id} className="text-[12.5px] border-b border-line/50 last:border-0">
                  <td className="px-[18px] py-3 font-semibold tabular-nums">{r.ordem}</td>
                  <td className="px-[18px] py-3">{r.nome}</td>
                  <td className="px-[18px] py-3">
                    <div className="flex gap-3 items-center">
                      <Link href={`/configuracao/fases?edit=${r.id}`} className="text-primary font-semibold">Editar</Link>
                      <form action={excluirFase}><input type="hidden" name="id" value={r.id} /><button className="text-muted font-semibold">Excluir</button></form>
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
