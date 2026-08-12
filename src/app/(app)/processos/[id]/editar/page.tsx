import { notFound, redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { processo, objeto, controladorAquisicao } from "@/db/schema";
import { getSession } from "@/lib/session";
import { podeGerenciarProcessos } from "@/lib/auth";
import { Card, PageHeader } from "@/components/ui";
import { FormularioCadastro, type Campo } from "@/components/form";
import { atualizarProcesso } from "../../actions";

export default async function EditarProcessoPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const sessao = await getSession();
  if (!podeGerenciarProcessos(sessao?.perfil)) redirect(`/processos/${id}`);

  const [p] = await db.select().from(processo).where(eq(processo.id, Number(id))).limit(1);
  if (!p) notFound();

  const objetos = await db.select().from(objeto).orderBy(objeto.nome);
  const controladores = await db.select().from(controladorAquisicao).orderBy(controladorAquisicao.nome);
  const campos: Campo[] = [
    { name: "id", tipo: "hidden", defaultValue: p?.id },
    { name: "numeroProcesso", label: "Número do processo (NUP)", required: true, placeholder: "00000.000000/0000-00", defaultValue: p?.numeroProcesso, col: 1 },
    { name: "dataAbertura", label: "Data de abertura", tipo: "date", required: true, defaultValue: p?.dataAbertura ?? new Date().toISOString().slice(0, 10), col: 1 },
    { name: "objetoId", label: "Objeto principal", tipo: "select", required: true, defaultValue: p?.objetoId ?? "", options: objetos.map((o) => ({ value: o.id, label: o.nome })), col: 1 },
    { name: "controladorId", label: "Controlador de aquisição", tipo: "select", defaultValue: p?.controladorId ?? "", options: controladores.map((c) => ({ value: c.id, label: c.nome })), col: 1 },
    { name: "tipoProcesso", label: "Tipo de processo", tipo: "select", defaultValue: p?.tipoProcesso ?? "", options: ["Aquisição", "Renovação", "Complementar"].map((v) => ({ value: v, label: v })), col: 1 },
    { name: "formaAquisicao", label: "Forma de aquisição", tipo: "select", defaultValue: p?.formaAquisicao ?? "", options: ["Pregão Eletrônico", "Dispensa", "Inexigibilidade", "Concorrência"].map((v) => ({ value: v, label: v })), col: 1 },
    { name: "prazoDias", label: "Prazo (dias)", tipo: "number", defaultValue: p?.prazoDias ?? "", col: 1 },
    { name: "mesProgramado", label: "Mês programado (1-12)", tipo: "number", defaultValue: p?.mesProgramado ?? "", col: 1 },
    { name: "anoProgramado", label: "Ano programado", tipo: "number", defaultValue: p?.anoProgramado ?? "", col: 1 },
  ];

  return (
    <>
      <PageHeader title={`Editar ${p.numeroProcesso}`} subtitle="Atualização do processo" />
      <Card className="p-[18px]"><FormularioCadastro acao={atualizarProcesso} campos={campos} enviarLabel="Salvar alterações" /></Card>
    </>
  );
}
