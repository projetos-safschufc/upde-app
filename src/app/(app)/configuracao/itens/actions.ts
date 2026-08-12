"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { item } from "@/db/schema";
import { exigirPerfil, ADMIN, mensagemErro } from "@/lib/auth";
import { str, strn, num } from "@/lib/parse";

type State = { error?: string };
const BASE = "/configuracao/itens";

function valores(fd: FormData) {
  return {
    descritivo: str(fd.get("descritivo")),
    objetoId: num(fd.get("objetoId")) ?? 0,
    codigoMaster: strn(fd.get("codigoMaster")),
    catmat: strn(fd.get("catmat")),
    apresentacao: strn(fd.get("apresentacao")),
    grupo: strn(fd.get("grupo")),
    classificacaoXyz: strn(fd.get("classificacaoXyz")),
    responsaveis: strn(fd.get("responsaveis")),
  };
}
export async function criarItem(_p: State, fd: FormData): Promise<State> {
  await exigirPerfil([ADMIN]);
  try { await db.insert(item).values(valores(fd)); }
  catch (e) { return { error: mensagemErro(e) }; }
  revalidatePath(BASE); redirect(BASE);
}
export async function atualizarItem(_p: State, fd: FormData): Promise<State> {
  await exigirPerfil([ADMIN]);
  try { await db.update(item).set(valores(fd)).where(eq(item.id, Number(fd.get("id")))); }
  catch (e) { return { error: mensagemErro(e) }; }
  revalidatePath(BASE); redirect(BASE);
}
export async function excluirItem(fd: FormData) {
  await exigirPerfil([ADMIN]);
  try { await db.delete(item).where(eq(item.id, Number(fd.get("id")))); } catch {}
  revalidatePath(BASE);
}
