"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { fase } from "@/db/schema";
import { exigirPerfil, ADMIN, mensagemErro } from "@/lib/auth";
import { str, strn, num } from "@/lib/parse";

type State = { error?: string };
const BASE = "/configuracao/fases";

export async function criarFase(_p: State, fd: FormData): Promise<State> {
  await exigirPerfil([ADMIN]);
  try { await db.insert(fase).values({ nome: str(fd.get("nome")), ordem: num(fd.get("ordem")) ?? 0 }); }
  catch (e) { return { error: mensagemErro(e) }; }
  revalidatePath(BASE); redirect(BASE);
}
export async function atualizarFase(_p: State, fd: FormData): Promise<State> {
  await exigirPerfil([ADMIN]);
  try { await db.update(fase).set({ nome: str(fd.get("nome")), ordem: num(fd.get("ordem")) ?? 0 }).where(eq(fase.id, Number(fd.get("id")))); }
  catch (e) { return { error: mensagemErro(e) }; }
  revalidatePath(BASE); redirect(BASE);
}
export async function excluirFase(fd: FormData) {
  await exigirPerfil([ADMIN]);
  try { await db.delete(fase).where(eq(fase.id, Number(fd.get("id")))); } catch {}
  revalidatePath(BASE);
}
