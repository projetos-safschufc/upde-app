"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { controladorAquisicao } from "@/db/schema";
import { exigirPerfil, ADMIN, mensagemErro } from "@/lib/auth";
import { str, strn, num } from "@/lib/parse";

type State = { error?: string };
const BASE = "/configuracao/controladores";

export async function criarControlador(_p: State, fd: FormData): Promise<State> {
  await exigirPerfil([ADMIN]);
  try { await db.insert(controladorAquisicao).values({ nome: str(fd.get("nome")), setorId: num(fd.get("setorId")) ?? 0 }); }
  catch (e) { return { error: mensagemErro(e) }; }
  revalidatePath(BASE); redirect(BASE);
}
export async function atualizarControlador(_p: State, fd: FormData): Promise<State> {
  await exigirPerfil([ADMIN]);
  try { await db.update(controladorAquisicao).set({ nome: str(fd.get("nome")), setorId: num(fd.get("setorId")) ?? 0 }).where(eq(controladorAquisicao.id, Number(fd.get("id")))); }
  catch (e) { return { error: mensagemErro(e) }; }
  revalidatePath(BASE); redirect(BASE);
}
export async function excluirControlador(fd: FormData) {
  await exigirPerfil([ADMIN]);
  try { await db.delete(controladorAquisicao).where(eq(controladorAquisicao.id, Number(fd.get("id")))); } catch {}
  revalidatePath(BASE);
}
