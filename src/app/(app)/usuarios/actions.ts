"use server";
import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { usuario } from "@/db/schema";
import { getSession } from "@/lib/session";

async function requireAdmin() {
  const u = await getSession();
  if (!u || u.perfil !== "Administrador") {
    throw new Error("Ação restrita ao administrador.");
  }
  return u;
}

export async function aprovarUsuario(formData: FormData) {
  const admin = await requireAdmin();
  const id = Number(formData.get("id"));
  await db
    .update(usuario)
    .set({ status: "ativo", aprovadoPor: admin.id, aprovadoEm: new Date() })
    .where(eq(usuario.id, id));
  revalidatePath("/usuarios");
}

export async function rejeitarUsuario(formData: FormData) {
  const admin = await requireAdmin();
  const id = Number(formData.get("id"));
  await db
    .update(usuario)
    .set({ status: "rejeitado", aprovadoPor: admin.id, aprovadoEm: new Date() })
    .where(eq(usuario.id, id));
  revalidatePath("/usuarios");
}

export async function inativarUsuario(formData: FormData) {
  await requireAdmin();
  const id = Number(formData.get("id"));
  await db.update(usuario).set({ status: "inativo" }).where(eq(usuario.id, id));
  revalidatePath("/usuarios");
}
