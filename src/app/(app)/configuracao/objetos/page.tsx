import Link from "next/link";
import { db } from "@/db";
import { objeto } from "@/db/schema";
import { Card, EmptyRow, PageHeader, TH } from "@/components/ui";
import { FormularioCadastro, type Campo } from "@/components/form";
import { criarObjeto, atualizarObjeto, excluirObjeto } from "./actions";

export default async function Page({ searchParams }: { searchParams: Promise<{ edit?: string }> }) {
  const { edit } = await searchParams;
  const registros = await db.select().from(objeto).orderBy(objeto.nome);
  const emEdicao = edit ? registros.find((r) => String(r.id) === edit) : null;
  const campos: Campo[] = [
    { name: "id", tipo: "hidden", defaultValue: emEdicao?.id },
    { name: "nome", label: "Nome do objeto", required: true, defaultValue: emEdicao?.nome, col: 1 },
    { name: "descricao", label: "Descrição", defaultValue: emEdicao?.descricao ?? "", col: 1 },
  ];
  return (
    <>
      <PageHeader title="Objetos" subtitle="Agrupamentos de materiais (ex.: EPI)" />
      <Card className="p-[18px]">
        <FormularioCadastro key={edit ?? "novo"} acao={emEdicao ? atualizarObjeto : criarObjeto} campos={campos} enviarLabel={emEdicao ? "Atualizar" : "Adicionar"} />
      </Card>
      <Card>
        <table className="w-full">
          <thead><tr><TH>Objeto</TH><TH>Descrição</TH><TH>Ações</TH></tr></thead>
          <tbody>
            {registros.length === 0 ? <EmptyRow colSpan={3}>Nenhum objeto cadastrado.</EmptyRow> :
              registros.map((r) => (
                <tr key={r.id} className="text-[12.5px] border-b border-line/50 last:border-0">
                  <td className="px-[18px] py-3 font-semibold">{r.nome}</td>
                  <td className="px-[18px] py-3 text-muted">{r.descricao ?? "—"}</td>
                  <td className="px-[18px] py-3">
                    <div className="flex gap-3 items-center">
                      <Link href={`/configuracao/objetos?edit=${r.id}`} className="text-primary font-semibold">Editar</Link>
                      <form action={excluirObjeto}><input type="hidden" name="id" value={r.id} /><button className="text-muted font-semibold">Excluir</button></form>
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
