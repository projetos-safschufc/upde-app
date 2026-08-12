import { sql } from "drizzle-orm";
import { db } from "@/db";
import { Badge, Card, EmptyRow, PageHeader, TH } from "@/components/ui";
import { dataBR } from "@/lib/format";

type Linha = {
  numero_processo: string; objeto_principal: string | null; setor_atual: string | null;
  fracassado: boolean; data_abertura: string; dias_setor: number | null; dias_total: number | null;
};

export default async function AcompanhamentosPage() {
  const rows = (await db.execute(sql`
    SELECT numero_processo, objeto_principal, setor_atual, fracassado, data_abertura,
      FLOOR(EXTRACT(EPOCH FROM tempo_no_setor_atual)/86400)::int AS dias_setor,
      FLOOR(EXTRACT(EPOCH FROM tempo_total)/86400)::int AS dias_total
    FROM upde_proc.vw_processo_status
    ORDER BY tempo_total DESC NULLS LAST
  `)).rows as Linha[];

  return (
    <>
      <PageHeader title="Acompanhamentos" subtitle="Localização atual e tempos de tramitação por processo" />
      <Card>
        <table className="w-full">
          <thead><tr><TH>Processo</TH><TH>Objeto</TH><TH>Setor Atual</TH><TH>Tempo no Setor</TH><TH>Tempo Total</TH><TH>Abertura</TH></tr></thead>
          <tbody>
            {rows.length === 0 ? <EmptyRow colSpan={6}>Nenhum processo em acompanhamento.</EmptyRow> :
              rows.map((r) => (
                <tr key={r.numero_processo} className="text-[12.5px] border-b border-line/50 last:border-0">
                  <td className="px-[18px] py-3 font-semibold">{r.numero_processo}</td>
                  <td className="px-[18px] py-3">{r.objeto_principal ?? "—"}</td>
                  <td className="px-[18px] py-3">{r.setor_atual ? <Badge kind="info">{r.setor_atual}</Badge> : <span className="text-muted">—</span>}</td>
                  <td className="px-[18px] py-3 tabular-nums">{r.dias_setor != null ? `${r.dias_setor} dias` : "—"}</td>
                  <td className="px-[18px] py-3 tabular-nums">{r.dias_total != null ? `${r.dias_total} dias` : "—"}</td>
                  <td className="px-[18px] py-3 tabular-nums text-muted">{dataBR(r.data_abertura)}</td>
                </tr>
              ))}
          </tbody>
        </table>
      </Card>
    </>
  );
}
