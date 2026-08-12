"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { setor } from "@/db/schema";
import { exigirPerfil, ADMIN, mensagemErro } from "@/lib/auth";
import { str, strn, num } from "@/lib/parse";

type State = { error?: string };
const BASE = "/configuracao/setores";

export async function criarSetor(_p: State, fd: FormData): Promise<State> {
  await exigirPerfil([ADMIN]);
  try {
    await db.insert(setor).values({ sigla: str(fd.get("sigla")), nome: str(fd.get("nome")), slaDias: num(fd.get("slaDias")) });
  } catch (e) { return { error: mensagemErro(e) }; }
  revalidatePath(BASE); redirect(BASE);
}
export async function atualizarSetor(_p: State, fd: FormData): Promise<State> {
  await exigirPerfil([ADMIN]);
  try {
    await db.update(setor).set({ sigla: str(fd.get("sigla")), nome: str(fd.get("nome")), slaDias: num(fd.get("slaDias")) })
      .where(eq(setor.id, Number(fd.get("id"))));
  } catch (e) { return { error: mensagemErro(e) }; }
  revalidatePath(BASE); redirect(BASE);
}
export async function excluirSetor(fd: FormData) {
  await exigirPerfil([ADMIN]);
  try { await db.delete(setor).where(eq(setor.id, Number(fd.get("id")))); } catch {}
  revalidatePath(BASE);
}
