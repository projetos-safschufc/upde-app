import Link from "next/link";
import { Plus, Search } from "lucide-react";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { processo, objeto } from "@/db/schema";
import { getSession } from "@/lib/session";
import { podeGerenciarProcessos } from "@/lib/auth";
import { Badge, Button, Card, EmptyRow, PageHeader, TH } from "@/components/ui";
import { statusProcesso } from "@/lib/status";
import { dataBR } from "@/lib/format";

export default async function ProcessosPage() {
  const sessao = await getSession();
  const podeGerir = podeGerenciarProcessos(sessao?.perfil);

  const rows = await db
    .select({
      id: processo.id, numero: processo.numeroProcesso, objeto: objeto.nome, tipo: processo.tipoProcesso,
      dataAbertura: processo.dataAbertura, prazoDias: processo.prazoDias,
      fracassado: processo.fracassado, dataFinal: processo.dataFinal,
    })
    .from(processo).leftJoin(objeto, eq(processo.objetoId, objeto.id))
    .orderBy(desc(processo.criadoEm)).limit(100);

  return (
    <>
      <PageHeader
        title="Processos"
        subtitle={`${rows.length} processo(s) cadastrado(s)`}
        action={podeGerir ? <Button href="/processos/novo"><Plus size={17} /> Novo Processo</Button> : undefined}
      />
      <Card>
        <div className="flex items-center gap-2.5 p-3.5 border-b border-line/60">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
            <input placeholder="Buscar por número ou objeto" className="w-full pl-9 pr-3 py-2.5 border border-line rounded-lg text-[12.5px] outline-none focus:border-primary" />
          </div>
        </div>
        <table className="w-full">
          <thead><tr><TH>Nº do Processo</TH><TH>Objeto</TH><TH>Tipo</TH><TH>Status</TH><TH>Data Abertura</TH><TH>Prazo</TH><TH>Ações</TH></tr></thead>
          <tbody>
            {rows.length === 0 ? <EmptyRow colSpan={7}>Nenhum processo cadastrado ainda.</EmptyRow> :
              rows.map((r) => {
                const s = statusProcesso(r);
                return (
                  <tr key={r.id} className="text-[12.5px] border-b border-line/50 last:border-0">
                    <td className="px-[18px] py-3 font-semibold">{r.numero}</td>
                    <td className="px-[18px] py-3">{r.objeto ?? "—"}</td>
                    <td className="px-[18px] py-3 text-muted">{r.tipo ?? "—"}</td>
                    <td className="px-[18px] py-3"><Badge kind={s.kind}>{s.label}</Badge></td>
                    <td className="px-[18px] py-3 tabular-nums text-muted">{dataBR(r.dataAbertura)}</td>
                    <td className="px-[18px] py-3 tabular-nums">{r.prazoDias ? `${r.prazoDias} dias` : "—"}</td>
                    <td className="px-[18px] py-3"><Link href={`/processos/${r.id}`} className="text-primary font-semibold">Ver detalhes</Link></td>
                  </tr>
                );
              })}
          </tbody>
        </table>
      </Card>
    </>
  );
}
