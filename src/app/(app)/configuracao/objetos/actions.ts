"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { objeto } from "@/db/schema";
import { exigirPerfil, ADMIN, mensagemErro } from "@/lib/auth";
import { str, strn, num } from "@/lib/parse";

type State = { error?: string };
const BASE = "/configuracao/objetos";

export async function criarObjeto(_p: State, fd: FormData): Promise<State> {
  await exigirPerfil([ADMIN]);
  try { await db.insert(objeto).values({ nome: str(fd.get("nome")), descricao: strn(fd.get("descricao")) }); }
  catch (e) { return { error: mensagemErro(e) }; }
  revalidatePath(BASE); redirect(BASE);
}
export async function atualizarObjeto(_p: State, fd: FormData): Promise<State> {
  await exigirPerfil([ADMIN]);
  try { await db.update(objeto).set({ nome: str(fd.get("nome")), descricao: strn(fd.get("descricao")) }).where(eq(objeto.id, Number(fd.get("id")))); }
  catch (e) { return { error: mensagemErro(e) }; }
  revalidatePath(BASE); redirect(BASE);
}
export async function excluirObjeto(fd: FormData) {
  await exigirPerfil([ADMIN]);
  try { await db.delete(objeto).where(eq(objeto.id, Number(fd.get("id")))); } catch {}
  revalidatePath(BASE);
}
