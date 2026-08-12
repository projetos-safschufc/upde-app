import Link from "next/link";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { item, objeto } from "@/db/schema";
import { Badge, Card, EmptyRow, PageHeader, TH } from "@/components/ui";
import { FormularioCadastro, type Campo } from "@/components/form";
import { criarItem, atualizarItem, excluirItem } from "./actions";

export default async function Page({ searchParams }: { searchParams: Promise<{ edit?: string }> }) {
  const { edit } = await searchParams;
  const objetos = await db.select().from(objeto).orderBy(objeto.nome);
  const registros = await db.select({
    id: item.id, descritivo: item.descritivo, objetoId: item.objetoId, objeto: objeto.nome,
    codigoMaster: item.codigoMaster, catmat: item.catmat, apresentacao: item.apresentacao,
    grupo: item.grupo, classificacaoXyz: item.classificacaoXyz, responsaveis: item.responsaveis,
  }).from(item).leftJoin(objeto, eq(item.objetoId, objeto.id)).orderBy(item.descritivo);
  const emEdicao = edit ? registros.find((r) => String(r.id) === edit) : null;
  const campos: Campo[] = [
    { name: "id", tipo: "hidden", defaultValue: emEdicao?.id },
    { name: "descritivo", label: "Descritivo", required: true, defaultValue: emEdicao?.descritivo, col: 2 },
    { name: "objetoId", label: "Objeto", tipo: "select", required: true, defaultValue: emEdicao?.objetoId ?? "",
      options: objetos.map((o) => ({ value: o.id, label: o.nome })), col: 1 },
    { name: "apresentacao", label: "Apresentação", defaultValue: emEdicao?.apresentacao ?? "", col: 1 },
    { name: "codigoMaster", label: "Código Master", defaultValue: emEdicao?.codigoMaster ?? "", col: 1 },
    { name: "catmat", label: "CATMAT", defaultValue: emEdicao?.catmat ?? "", col: 1 },
    { name: "grupo", label: "Grupo", defaultValue: emEdicao?.grupo ?? "", col: 1 },
    { name: "classificacaoXyz", label: "Classificação XYZ", tipo: "select", defaultValue: emEdicao?.classificacaoXyz ?? "",
      options: [{ value: "X", label: "X" }, { value: "Y", label: "Y" }, { value: "Z", label: "Z" }], col: 1 },
    { name: "responsaveis", label: "Responsáveis", defaultValue: emEdicao?.responsaveis ?? "", col: 2 },
  ];
  return (
    <>
      <PageHeader title="Itens" subtitle="Materiais e classificação XYZ" />
      <Card className="p-[18px]">
        <FormularioCadastro key={edit ?? "novo"} acao={emEdicao ? atualizarItem : criarItem} campos={campos} enviarLabel={emEdicao ? "Atualizar" : "Adicionar"} />
      </Card>
      <Card>
        <table className="w-full">
          <thead><tr><TH>Descritivo</TH><TH>Objeto</TH><TH>CATMAT</TH><TH>XYZ</TH><TH>Ações</TH></tr></thead>
          <tbody>
            {registros.length === 0 ? <EmptyRow colSpan={5}>Nenhum item cadastrado.</EmptyRow> :
              registros.map((r) => (
                <tr key={r.id} className="text-[12.5px] border-b border-line/50 last:border-0">
                  <td className="px-[18px] py-3 font-semibold">{r.descritivo}</td>
                  <td className="px-[18px] py-3 text-muted">{r.objeto ?? "—"}</td>
                  <td className="px-[18px] py-3 tabular-nums text-muted">{r.catmat ?? "—"}</td>
                  <td className="px-[18px] py-3">{r.classificacaoXyz ? <Badge kind="info">{r.classificacaoXyz}</Badge> : "—"}</td>
                  <td className="px-[18px] py-3">
                    <div className="flex gap-3 items-center">
                      <Link href={`/configuracao/itens?edit=${r.id}`} className="text-primary font-semibold">Editar</Link>
                      <form action={excluirItem}><input type="hidden" name="id" value={r.id} /><button className="text-muted font-semibold">Excluir</button></form>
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
