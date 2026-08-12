import Link from "next/link";
import { FileText, Clock, CheckCircle2, AlertTriangle, Plus } from "lucide-react";
import { desc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { processo, objeto } from "@/db/schema";
import { Badge, Button, Card, CardTitle, PageHeader, StatCard, TH } from "@/components/ui";
import { statusProcesso } from "@/lib/status";

type Contagem = { total: number; concluidos: number; atraso: number; andamento: number };

export default async function DashboardPage() {
  const contagem = (await db.execute(sql`
    SELECT
      count(*)::int AS total,
      count(*) FILTER (WHERE data_final IS NOT NULL)::int AS concluidos,
      count(*) FILTER (WHERE data_final IS NULL AND fracassado = false
        AND prazo_dias IS NOT NULL
        AND data_abertura + make_interval(days => prazo_dias) < now())::int AS atraso,
      count(*) FILTER (WHERE data_final IS NULL AND fracassado = false
        AND NOT (prazo_dias IS NOT NULL
          AND data_abertura + make_interval(days => prazo_dias) < now()))::int AS andamento
    FROM upde_proc.processo
  `)).rows[0] as Contagem | undefined;

  const c = contagem ?? { total: 0, concluidos: 0, atraso: 0, andamento: 0 };

  const recentes = await db
    .select({
      id: processo.id,
      numero: processo.numeroProcesso,
      objeto: objeto.nome,
      dataAbertura: processo.dataAbertura,
      prazoDias: processo.prazoDias,
      fracassado: processo.fracassado,
      dataFinal: processo.dataFinal,
    })
    .from(processo)
    .leftJoin(objeto, eq(processo.objetoId, objeto.id))
    .orderBy(desc(processo.criadoEm))
    .limit(5);

  return (
    <>
      <PageHeader
        title="Dashboard"
        subtitle="Visão geral dos processos de aquisição"
        action={<Button href="/processos"><Plus size={17} /> Novo Processo</Button>}
      />
      <div className="grid grid-cols-4 gap-4">
        <StatCard label="Total de Processos" value={String(c.total)} tone="info" icon={<FileText size={20} />} />
        <StatCard label="Em Andamento" value={String(c.andamento)} tone="andamento" icon={<Clock size={20} />} />
        <StatCard label="Concluídos" value={String(c.concluidos)} tone="concluido" icon={<CheckCircle2 size={20} />} />
        <StatCard label="Em Atraso" value={String(c.atraso)} tone="atraso" icon={<AlertTriangle size={20} />} />
      </div>
      <Card>
        <CardTitle>Processos Recentes</CardTitle>
        <table className="w-full">
          <thead>
            <tr>
              <TH>Processo</TH><TH>Objeto</TH><TH>Status</TH><TH>Data Abertura</TH><TH>Prazo</TH><TH>Ações</TH>
            </tr>
          </thead>
          <tbody>
            {recentes.length === 0 ? (
              <tr><td colSpan={6} className="px-[18px] py-10 text-center text-muted text-sm">Nenhum processo cadastrado ainda.</td></tr>
            ) : (
              recentes.map((r) => {
                const s = statusProcesso(r);
                return (
                  <tr key={r.id} className="text-[12.5px] border-b border-line/50 last:border-0">
                    <td className="px-[18px] py-3 font-semibold">{r.numero}</td>
                    <td className="px-[18px] py-3">{r.objeto ?? "—"}</td>
                    <td className="px-[18px] py-3"><Badge kind={s.kind}>{s.label}</Badge></td>
                    <td className="px-[18px] py-3 tabular-nums text-muted">{r.dataAbertura}</td>
                    <td className="px-[18px] py-3 tabular-nums">{r.prazoDias ? `${r.prazoDias} dias` : "—"}</td>
                    <td className="px-[18px] py-3"><Link href={`/processos/${r.id}`} className="text-primary font-semibold">Ver detalhes</Link></td>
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
