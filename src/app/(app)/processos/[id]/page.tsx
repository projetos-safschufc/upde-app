import Link from "next/link";
import { notFound } from "next/navigation";
import { Pencil, Trash2 } from "lucide-react";
import { and, desc, eq, sql } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import { db } from "@/db";
import { processo, objeto, controladorAquisicao, processoItem, item, tramitacao, setor, fase, usuario } from "@/db/schema";

const setorDestino = alias(setor, "setor_destino");
import { getSession } from "@/lib/session";
import { podeGerenciarProcessos } from "@/lib/auth";
import { Badge, Button, Card, CardTitle, EmptyRow, PageHeader, TH } from "@/components/ui";
import { statusProcesso } from "@/lib/status";
import { dataBR, dataHoraBR } from "@/lib/format";
import { TramitacaoForm, AddItemForm } from "@/components/processo-forms";
import { excluirProcesso, desvincularItem } from "../actions";

export default async function ProcessoDetalhePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const pid = Number(id);
  const sessao = await getSession();
  const podeGerir = podeGerenciarProcessos(sessao?.perfil);

  const [p] = await db.select({
    id: processo.id, numero: processo.numeroProcesso, objeto: objeto.nome, tipo: processo.tipoProcesso,
    forma: processo.formaAquisicao, controlador: controladorAquisicao.nome, dataAbertura: processo.dataAbertura,
    prazoDias: processo.prazoDias, mesProgramado: processo.mesProgramado, anoProgramado: processo.anoProgramado,
    fracassado: processo.fracassado, dataFinal: processo.dataFinal,
  }).from(processo)
    .leftJoin(objeto, eq(processo.objetoId, objeto.id))
    .leftJoin(controladorAquisicao, eq(processo.controladorId, controladorAquisicao.id))
    .where(eq(processo.id, pid)).limit(1);
  if (!p) notFound();

  const loc = (await db.execute(sql`
    SELECT setor_atual,
      FLOOR(EXTRACT(EPOCH FROM tempo_no_setor_atual)/86400)::int AS dias_setor,
      FLOOR(EXTRACT(EPOCH FROM tempo_total)/86400)::int AS dias_total
    FROM upde_proc.vw_processo_status WHERE id = ${pid}
  `)).rows[0] as { setor_atual: string | null; dias_setor: number | null; dias_total: number | null } | undefined;

  const itensVinc = await db.select({
    itemId: processoItem.itemId, descritivo: item.descritivo, objeto: objeto.nome, quantidade: processoItem.quantidade,
  }).from(processoItem)
    .innerJoin(item, eq(processoItem.itemId, item.id))
    .leftJoin(objeto, eq(item.objetoId, objeto.id))
    .where(eq(processoItem.processoId, pid));

  const movs = await db.select({
    id: tramitacao.id, origem: setor.sigla, destino: setorDestino.sigla, fase: fase.nome,
    responsavel: usuario.nome, atividade: tramitacao.atividade, data: tramitacao.dataTramitacao,
  }).from(tramitacao)
    .leftJoin(setor, eq(tramitacao.setorOrigemId, setor.id))
    .leftJoin(setorDestino, eq(tramitacao.setorDestinoId, setorDestino.id))
    .leftJoin(fase, eq(tramitacao.faseId, fase.id))
    .leftJoin(usuario, eq(tramitacao.responsavelId, usuario.id))
    .where(eq(tramitacao.processoId, pid))
    .orderBy(desc(tramitacao.dataTramitacao), desc(tramitacao.id));

  const st = statusProcesso(p);

  const setores = podeGerir ? await db.select({ id: setor.id, label: setor.sigla }).from(setor).orderBy(setor.sigla) : [];
  const fases = podeGerir ? await db.select({ id: fase.id, label: fase.nome }).from(fase).orderBy(fase.ordem) : [];
  const itensDisp = podeGerir ? await db.select({ id: item.id, label: item.descritivo }).from(item).orderBy(item.descritivo) : [];

  return (
    <>
      <PageHeader
        title={`Processo ${p.numero}`}
        subtitle={`${p.objeto ?? ""} · aberto em ${dataBR(p.dataAbertura)}`}
        action={podeGerir ? (
          <div className="flex gap-2 items-center">
            <Button href={`/processos/${p.id}/editar`} variant="ghost"><Pencil size={16} /> Editar</Button>
            <form action={excluirProcesso}><input type="hidden" name="id" value={p.id} />
              <button className="inline-flex items-center gap-2 rounded-lg px-3.5 py-2.5 text-[12.5px] font-semibold border border-line bg-surface text-red-700 hover:bg-red-50"><Trash2 size={16} /> Excluir</button>
            </form>
          </div>
        ) : undefined}
      />

      <div className="flex items-center gap-3">
        <Badge kind={st.kind}>{st.label}</Badge>
        {loc?.setor_atual && <span className="text-xs text-muted">Setor atual: <b className="text-ink">{loc.setor_atual}</b></span>}
      </div>

      <div className="grid grid-cols-[1fr_320px] gap-5 items-start">
        <div className="flex flex-col gap-5">
          <Card>
            <CardTitle>Informações do processo</CardTitle>
            <div className="grid grid-cols-3 gap-5 p-[18px]">
              <Campo k="Objeto principal" v={p.objeto} />
              <Campo k="Tipo de processo" v={p.tipo} />
              <Campo k="Forma de aquisição" v={p.forma} />
              <Campo k="Controlador" v={p.controlador} />
              <Campo k="Data de abertura" v={dataBR(p.dataAbertura)} />
              <Campo k="Prazo" v={p.prazoDias ? `${p.prazoDias} dias` : null} />
              <Campo k="Mês/Ano programado" v={p.mesProgramado ? `${p.mesProgramado}/${p.anoProgramado ?? ""}` : null} />
              <Campo k="Data final" v={dataBR(p.dataFinal)} />
            </div>
          </Card>

          <Card>
            <CardTitle>Itens vinculados</CardTitle>
            <table className="w-full">
              <thead><tr><TH>Descritivo</TH><TH>Objeto</TH><TH>Qtd.</TH>{podeGerir && <TH>Ações</TH>}</tr></thead>
              <tbody>
                {itensVinc.length === 0 ? <EmptyRow colSpan={podeGerir ? 4 : 3}>Nenhum item vinculado.</EmptyRow> :
                  itensVinc.map((it) => (
                    <tr key={it.itemId} className="text-[12.5px] border-b border-line/50 last:border-0">
                      <td className="px-[18px] py-3">{it.descritivo}</td>
                      <td className="px-[18px] py-3 text-muted">{it.objeto ?? "—"}</td>
                      <td className="px-[18px] py-3 tabular-nums">{it.quantidade ?? "—"}</td>
                      {podeGerir && <td className="px-[18px] py-3">
                        <form action={desvincularItem}><input type="hidden" name="processoId" value={p.id} /><input type="hidden" name="itemId" value={it.itemId} />
                          <button className="text-muted font-semibold">Remover</button></form>
                      </td>}
                    </tr>
                  ))}
              </tbody>
            </table>
            {podeGerir && <AddItemForm processoId={p.id} itens={itensDisp} />}
          </Card>

          <Card>
            <CardTitle>Tramitação</CardTitle>
            <div className="p-[6px_18px_18px]">
              {movs.length === 0 ? <p className="text-muted text-sm py-6 text-center">Nenhuma tramitação registrada.</p> :
                movs.map((m, i) => (
                  <div key={m.id} className="flex gap-3.5 pt-4">
                    <div className="flex flex-col items-center">
                      <div className={`w-3 h-3 rounded-full mt-1 border-[3px] ${i === 0 ? "border-primary bg-primary-soft" : "border-line bg-surface"}`} />
                      {i < movs.length - 1 && <div className="flex-1 w-0.5 bg-line" />}
                    </div>
                    <div className="pb-1">
                      <div className="text-[12.5px] font-semibold flex items-center gap-2">
                        {m.origem ? `${m.origem} → ${m.destino}` : `Entrada → ${m.destino}`}
                        {i === 0 && <Badge kind="info">Setor atual</Badge>}
                      </div>
                      {m.fase && <div className="text-[11.5px] text-muted mt-0.5">Fase: {m.fase}</div>}
                      <div className="text-[12px] mt-1">{m.atividade}</div>
                      <div className="text-[11.5px] text-muted mt-1">Responsável: {m.responsavel ?? "—"} · {dataHoraBR(m.data)}</div>
                    </div>
                  </div>
                ))}
            </div>
            {podeGerir && <div className="border-t border-line/60"><TramitacaoForm processoId={p.id} setores={setores} fases={fases} /></div>}
          </Card>
        </div>

        <Card>
          <CardTitle>Localização e prazos</CardTitle>
          <Mini k="Setor atual" v={loc?.setor_atual ?? "—"} />
          <Mini k="Tempo no setor atual" v={loc?.dias_setor != null ? `${loc.dias_setor} dias` : "—"} />
          <Mini k="Tempo total do processo" v={loc?.dias_total != null ? `${loc.dias_total} dias` : "—"} />
          <div className="p-[16px_18px]"><div className="text-[11px] text-muted font-medium mb-1.5">Situação</div><Badge kind={st.kind}>{st.label}</Badge></div>
        </Card>
      </div>
    </>
  );
}

function Campo({ k, v }: { k: string; v: string | null }) {
  return <div><div className="text-[11px] text-muted font-medium mb-1">{k}</div><div className="text-[13px] font-medium">{v || "—"}</div></div>;
}
function Mini({ k, v }: { k: string; v: string }) {
  return <div className="p-[16px_18px] border-b border-line/50"><div className="text-[11px] text-muted font-medium">{k}</div><div className="text-[18px] font-bold mt-1 tabular-nums">{v}</div></div>;
}
