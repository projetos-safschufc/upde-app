import { FileText, CheckCircle2, XCircle, Clock } from "lucide-react";
import { sql } from "drizzle-orm";
import { db } from "@/db";
import { Card, CardTitle, PageHeader, StatCard } from "@/components/ui";
import { GraficoBarras, GraficoPizza } from "@/components/charts";

type Ponto = { nome: string; valor: number };

export default async function RelatoriosPage() {
  const resumo = (await db.execute(sql`
    SELECT
      count(*)::int AS total,
      count(*) FILTER (WHERE data_final IS NOT NULL)::int AS concluidos,
      count(*) FILTER (WHERE fracassado = true)::int AS fracassados,
      count(*) FILTER (WHERE data_final IS NULL AND fracassado = false)::int AS andamento
    FROM upde_proc.processo
  `)).rows[0] as { total: number; concluidos: number; fracassados: number; andamento: number } | undefined;
  const r = resumo ?? { total: 0, concluidos: 0, fracassados: 0, andamento: 0 };

  const porStatus = (await db.execute(sql`
    SELECT
      count(*) FILTER (WHERE data_final IS NULL AND fracassado = false
        AND NOT (prazo_dias IS NOT NULL AND data_abertura + make_interval(days => prazo_dias) < now()))::int AS andamento,
      count(*) FILTER (WHERE data_final IS NULL AND fracassado = false
        AND prazo_dias IS NOT NULL AND data_abertura + make_interval(days => prazo_dias) < now())::int AS atraso,
      count(*) FILTER (WHERE data_final IS NOT NULL)::int AS concluidos,
      count(*) FILTER (WHERE fracassado = true)::int AS fracassados
    FROM upde_proc.processo
  `)).rows[0] as { andamento: number; atraso: number; concluidos: number; fracassados: number } | undefined;
  const ps = porStatus ?? { andamento: 0, atraso: 0, concluidos: 0, fracassados: 0 };
  const statusData: Ponto[] = [
    { nome: "Em andamento", valor: ps.andamento },
    { nome: "Em atraso", valor: ps.atraso },
    { nome: "Concluídos", valor: ps.concluidos },
    { nome: "Fracassados", valor: ps.fracassados },
  ];

  const porSetor = (await db.execute(sql`
    SELECT COALESCE(setor_atual, '—') AS nome, count(*)::int AS valor
    FROM upde_proc.vw_processo_status GROUP BY setor_atual ORDER BY valor DESC
  `)).rows as Ponto[];

  const tempoSetor = (await db.execute(sql`
    SELECT s.sigla AS nome, ROUND(AVG(EXTRACT(EPOCH FROM t.permanencia)/86400))::int AS valor
    FROM upde_proc.vw_tempo_por_setor t JOIN upde_proc.setor s ON s.id = t.setor_id
    GROUP BY s.sigla ORDER BY valor DESC
  `)).rows as Ponto[];

  return (
    <>
      <PageHeader title="Relatórios" subtitle="Indicadores e estatísticas dos processos de aquisição" />
      <div className="grid grid-cols-4 gap-4">
        <StatCard label="Total de Processos" value={String(r.total)} tone="info" icon={<FileText size={20} />} />
        <StatCard label="Em Andamento" value={String(r.andamento)} tone="andamento" icon={<Clock size={20} />} />
        <StatCard label="Concluídos" value={String(r.concluidos)} tone="concluido" icon={<CheckCircle2 size={20} />} />
        <StatCard label="Fracassados" value={String(r.fracassados)} tone="atraso" icon={<XCircle size={20} />} />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <Card><CardTitle>Processos por status</CardTitle><div className="p-4"><GraficoPizza dados={statusData} /></div></Card>
        <Card><CardTitle>Processos por setor atual</CardTitle><div className="p-4"><GraficoBarras dados={porSetor} /></div></Card>
      </div>
      <Card><CardTitle>Tempo médio de permanência por setor (dias)</CardTitle><div className="p-4"><GraficoBarras dados={tempoSetor} cor="#0D9488" /></div></Card>
    </>
  );
}
