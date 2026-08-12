"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { processo, processoItem, tramitacao } from "@/db/schema";
import { exigirPerfil, ADMIN, GESTOR, mensagemErro } from "@/lib/auth";
import { str, strn, num } from "@/lib/parse";

type State = { error?: string };
const GEST = [ADMIN, GESTOR];

function valores(fd: FormData) {
  return {
    numeroProcesso: str(fd.get("numeroProcesso")),
    objetoId: num(fd.get("objetoId")) ?? 0,
    dataAbertura: str(fd.get("dataAbertura")) || new Date().toISOString().slice(0, 10),
    tipoProcesso: strn(fd.get("tipoProcesso")),
    formaAquisicao: strn(fd.get("formaAquisicao")),
    controladorId: num(fd.get("controladorId")),
    mesProgramado: num(fd.get("mesProgramado")),
    anoProgramado: num(fd.get("anoProgramado")),
    prazoDias: num(fd.get("prazoDias")),
  };
}

export async function criarProcesso(_p: State, fd: FormData): Promise<State> {
  await exigirPerfil(GEST);
  let novoId: number;
  try {
    const [row] = await db.insert(processo).values(valores(fd)).returning({ id: processo.id });
    novoId = row.id;
  } catch (e) { return { error: mensagemErro(e) }; }
  revalidatePath("/processos");
  redirect(`/processos/${novoId}`);
}

export async function atualizarProcesso(_p: State, fd: FormData): Promise<State> {
  await exigirPerfil(GEST);
  const id = Number(fd.get("id"));
  try { await db.update(processo).set(valores(fd)).where(eq(processo.id, id)); }
  catch (e) { return { error: mensagemErro(e) }; }
  revalidatePath(`/processos/${id}`);
  redirect(`/processos/${id}`);
}

export async function excluirProcesso(fd: FormData) {
  await exigirPerfil(GEST);
  await db.delete(processo).where(eq(processo.id, Number(fd.get("id"))));
  redirect("/processos");
}

export async function vincularItem(_p: State, fd: FormData): Promise<State> {
  await exigirPerfil(GEST);
  const processoId = Number(fd.get("processoId"));
  try {
    await db.insert(processoItem).values({
      processoId, itemId: num(fd.get("itemId")) ?? 0, quantidade: strn(fd.get("quantidade")),
    });
  } catch (e) { return { error: mensagemErro(e) }; }
  revalidatePath(`/processos/${processoId}`);
  return {};
}

export async function desvincularItem(fd: FormData) {
  await exigirPerfil(GEST);
  const processoId = Number(fd.get("processoId"));
  const itemId = Number(fd.get("itemId"));
  await db.delete(processoItem).where(and(eq(processoItem.processoId, processoId), eq(processoItem.itemId, itemId)));
  revalidatePath(`/processos/${processoId}`);
}

export async function registrarTramitacao(_p: State, fd: FormData): Promise<State> {
  const u = await exigirPerfil(GEST);
  const processoId = Number(fd.get("processoId"));
  try {
    await db.insert(tramitacao).values({
      processoId,
      setorDestinoId: num(fd.get("setorDestinoId")) ?? 0,
      faseId: num(fd.get("faseId")),
      responsavelId: u.id,
      atividade: str(fd.get("atividade")),
    });
  } catch (e) { return { error: mensagemErro(e) }; }
  revalidatePath(`/processos/${processoId}`);
  return {};
}
