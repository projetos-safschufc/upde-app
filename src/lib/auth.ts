import { getSession, type SessionUser } from "./session";

export const ADMIN = "Administrador";
export const GESTOR = "Gestor";
export const USUARIO = "Usuário";

export const ehAdmin = (p?: string) => p === ADMIN;
export const podeGerenciarProcessos = (p?: string) => p === ADMIN || p === GESTOR;

export async function exigirPerfil(perfis: string[]): Promise<SessionUser> {
  const u = await getSession();
  if (!u || !perfis.includes(u.perfil)) throw new Error("Acesso não autorizado.");
  return u;
}

export function mensagemErro(e: unknown): string {
  const msg = e instanceof Error ? e.message : String(e);
  if (/duplicate key|unique/i.test(msg)) return "Já existe um registro com esses dados.";
  if (/check constraint/i.test(msg)) return "Dados inválidos para uma das regras de validação.";
  if (/foreign key/i.test(msg)) return "Registro vinculado a outros dados; não é possível concluir.";
  if (/Tramitacao inconsistente/i.test(msg)) return "A origem informada difere do setor atual do processo.";
  return "Não foi possível concluir a operação.";
}
