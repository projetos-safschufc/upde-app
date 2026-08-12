"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { perfil } from "@/db/schema";
import { exigirPerfil, ADMIN, mensagemErro } from "@/lib/auth";
import { str, strn, num } from "@/lib/parse";

type State = { error?: string };
const BASE = "/configuracao/perfis";

export async function criarPerfil(_p: State, fd: FormData): Promise<State> {
  await exigirPerfil([ADMIN]);
  try { await db.insert(perfil).values({ nome: str(fd.get("nome")), descricao: strn(fd.get("descricao")) }); }
  catch (e) { return { error: mensagemErro(e) }; }
  revalidatePath(BASE); redirect(BASE);
}
export async function atualizarPerfil(_p: State, fd: FormData): Promise<State> {
  await exigirPerfil([ADMIN]);
  try { await db.update(perfil).set({ nome: str(fd.get("nome")), descricao: strn(fd.get("descricao")) }).where(eq(perfil.id, Number(fd.get("id")))); }
  catch (e) { return { error: mensagemErro(e) }; }
  revalidatePath(BASE); redirect(BASE);
}
export async function excluirPerfil(fd: FormData) {
  await exigirPerfil([ADMIN]);
  try { await db.delete(perfil).where(eq(perfil.id, Number(fd.get("id")))); } catch {}
  revalidatePath(BASE);
}
