"use server";
import { redirect } from "next/navigation";
import { eq, sql } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { usuario, perfil } from "@/db/schema";
import { hashPassword, verifyPassword } from "@/lib/password";
import { createSession, destroySession } from "@/lib/session";

type State = { error?: string };

const loginSchema = z.object({
  email: z.string().email("E-mail inválido"),
  senha: z.string().min(1, "Informe a senha"),
});

export async function login(_prev: State, formData: FormData): Promise<State> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    senha: formData.get("senha"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const { email, senha } = parsed.data;
  const [u] = await db
    .select()
    .from(usuario)
    .where(sql`lower(${usuario.email}) = lower(${email})`)
    .limit(1);

  if (!u || !(await verifyPassword(u.senhaHash, senha))) {
    return { error: "E-mail ou senha incorretos." };
  }
  if (u.status !== "ativo") {
    return { error: "Cadastro ainda não aprovado pelo administrador." };
  }

  const [p] = await db.select().from(perfil).where(eq(perfil.id, u.perfilId)).limit(1);
  await createSession({ id: u.id, nome: u.nome, email: u.email, perfil: p?.nome ?? "Usuário" });
  redirect("/dashboard");
}

const cadastroSchema = z.object({
  nome: z.string().min(3, "Informe o nome completo"),
  email: z.string().email("E-mail inválido"),
  senha: z.string().min(8, "A senha deve ter ao menos 8 caracteres"),
});

export async function cadastro(_prev: State, formData: FormData): Promise<State> {
  const parsed = cadastroSchema.safeParse({
    nome: formData.get("nome"),
    email: formData.get("email"),
    senha: formData.get("senha"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const { nome, email, senha } = parsed.data;

  const [existe] = await db
    .select({ id: usuario.id })
    .from(usuario)
    .where(sql`lower(${usuario.email}) = lower(${email})`)
    .limit(1);
  if (existe) return { error: "Já existe um cadastro com este e-mail." };

  const [p] = await db.select().from(perfil).where(eq(perfil.nome, "Usuário")).limit(1);
  if (!p) return { error: "Perfil padrão não encontrado. Execute o seed inicial." };

  await db.insert(usuario).values({
    nome,
    email,
    senhaHash: await hashPassword(senha),
    status: "pendente",
    perfilId: p.id,
  });

  redirect("/login?cadastro=ok");
}

export async function logout() {
  await destroySession();
  redirect("/login");
}
