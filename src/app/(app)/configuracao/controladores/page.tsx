import Link from "next/link";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { controladorAquisicao, setor } from "@/db/schema";
import { Card, EmptyRow, PageHeader, TH } from "@/components/ui";
import { FormularioCadastro, type Campo } from "@/components/form";
import { criarControlador, atualizarControlador, excluirControlador } from "./actions";

export default async function Page({ searchParams }: { searchParams: Promise<{ edit?: string }> }) {
  const { edit } = await searchParams;
  const setores = await db.select().from(setor).orderBy(setor.sigla);
  const registros = await db.select({
    id: controladorAquisicao.id, nome: controladorAquisicao.nome, setorId: controladorAquisicao.setorId, setor: setor.sigla,
  }).from(controladorAquisicao).leftJoin(setor, eq(controladorAquisicao.setorId, setor.id)).orderBy(controladorAquisicao.nome);
  const emEdicao = edit ? registros.find((r) => String(r.id) === edit) : null;
  const campos: Campo[] = [
    { name: "id", tipo: "hidden", defaultValue: emEdicao?.id },
    { name: "nome", label: "Nome", required: true, defaultValue: emEdicao?.nome, col: 1 },
    { name: "setorId", label: "Setor", tipo: "select", required: true, defaultValue: emEdicao?.setorId ?? "",
      options: setores.map((s) => ({ value: s.id, label: s.sigla })), col: 1 },
  ];
  return (
    <>
      <PageHeader title="Controladores de Aquisição" subtitle="Responsáveis pelo controle das aquisições" />
      <Card className="p-[18px]">
        <FormularioCadastro key={edit ?? "novo"} acao={emEdicao ? atualizarControlador : criarControlador} campos={campos} enviarLabel={emEdicao ? "Atualizar" : "Adicionar"} />
      </Card>
      <Card>
        <table className="w-full">
          <thead><tr><TH>Nome</TH><TH>Setor</TH><TH>Ações</TH></tr></thead>
          <tbody>
            {registros.length === 0 ? <EmptyRow colSpan={3}>Nenhum controlador cadastrado.</EmptyRow> :
              registros.map((r) => (
                <tr key={r.id} className="text-[12.5px] border-b border-line/50 last:border-0">
                  <td className="px-[18px] py-3 font-semibold">{r.nome}</td>
                  <td className="px-[18px] py-3 text-muted">{r.setor ?? "—"}</td>
                  <td className="px-[18px] py-3">
                    <div className="flex gap-3 items-center">
                      <Link href={`/configuracao/controladores?edit=${r.id}`} className="text-primary font-semibold">Editar</Link>
                      <form action={excluirControlador}><input type="hidden" name="id" value={r.id} /><button className="text-muted font-semibold">Excluir</button></form>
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
