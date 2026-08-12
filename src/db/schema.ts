import {
  pgSchema, integer, bigint, varchar, text, boolean, timestamp, date,
  smallint, numeric, primaryKey, index, uniqueIndex, type AnyPgColumn,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

/**
 * Schema tipado do sistema UPDE (banco SAFS, schema `upde`).
 *
 * IMPORTANTE: constraints de CHECK, triggers, funções e views são criados pela
 * migration SQL (drizzle/0000_init.sql), que é a fonte da verdade da estrutura
 * do banco. Este arquivo espelha as tabelas apenas para consultas tipadas.
 */

export const upde = pgSchema("upde_proc");

export const statusUsuario = upde.enum("status_usuario", [
  "pendente", "ativo", "inativo", "rejeitado",
]);

export const perfil = upde.table("perfil", {
  id: integer("id").generatedByDefaultAsIdentity().primaryKey(),
  nome: varchar("nome", { length: 50 }).notNull().unique(),
  descricao: varchar("descricao", { length: 255 }),
  criadoEm: timestamp("criado_em", { withTimezone: true }).notNull().defaultNow(),
});

export const setor = upde.table("setor", {
  id: integer("id").generatedByDefaultAsIdentity().primaryKey(),
  nome: varchar("nome", { length: 100 }).notNull(),
  sigla: varchar("sigla", { length: 20 }).notNull().unique(),
  slaDias: integer("sla_dias"),
  ativo: boolean("ativo").notNull().default(true),
  criadoEm: timestamp("criado_em", { withTimezone: true }).notNull().defaultNow(),
});

export const usuario = upde.table("usuario", {
  id: integer("id").generatedByDefaultAsIdentity().primaryKey(),
  nome: varchar("nome", { length: 150 }).notNull(),
  email: varchar("email", { length: 255 }).notNull(),
  senhaHash: varchar("senha_hash", { length: 255 }).notNull(),
  status: statusUsuario("status").notNull().default("pendente"),
  perfilId: integer("perfil_id").notNull().references(() => perfil.id),
  setorId: integer("setor_id").references(() => setor.id),
  aprovadoPor: integer("aprovado_por").references((): AnyPgColumn => usuario.id),
  aprovadoEm: timestamp("aprovado_em", { withTimezone: true }),
  criadoEm: timestamp("criado_em", { withTimezone: true }).notNull().defaultNow(),
  atualizadoEm: timestamp("atualizado_em", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [
  uniqueIndex("uq_usuario_email_lower").on(sql`lower(${t.email})`),
  index("idx_usuario_status").on(t.status),
  index("idx_usuario_perfil").on(t.perfilId),
  index("idx_usuario_setor").on(t.setorId),
  index("idx_usuario_aprovado_por").on(t.aprovadoPor),
]);

export const fase = upde.table("fase", {
  id: integer("id").generatedByDefaultAsIdentity().primaryKey(),
  nome: varchar("nome", { length: 120 }).notNull(),
  ordem: integer("ordem").notNull(),
  ativo: boolean("ativo").notNull().default(true),
  criadoEm: timestamp("criado_em", { withTimezone: true }).notNull().defaultNow(),
});

export const objeto = upde.table("objeto", {
  id: integer("id").generatedByDefaultAsIdentity().primaryKey(),
  nome: varchar("nome", { length: 120 }).notNull().unique(),
  descricao: varchar("descricao", { length: 255 }),
  ativo: boolean("ativo").notNull().default(true),
  criadoEm: timestamp("criado_em", { withTimezone: true }).notNull().defaultNow(),
  atualizadoEm: timestamp("atualizado_em", { withTimezone: true }).notNull().defaultNow(),
});

export const item = upde.table("item", {
  id: integer("id").generatedByDefaultAsIdentity().primaryKey(),
  codigoMaster: varchar("codigo_master", { length: 50 }),
  aghuHu: varchar("aghu_hu", { length: 50 }),
  aghuMe: varchar("aghu_me", { length: 50 }),
  catmat: varchar("catmat", { length: 50 }),
  ebserh: varchar("ebserh", { length: 50 }),
  descritivo: text("descritivo").notNull(),
  apresentacao: varchar("apresentacao", { length: 120 }),
  objetoId: integer("objeto_id").notNull().references(() => objeto.id),
  grupo: varchar("grupo", { length: 120 }),
  responsaveis: varchar("responsaveis", { length: 255 }),
  classificacaoXyz: varchar("classificacao_xyz", { length: 1 }),
  ativo: boolean("ativo").notNull().default(true),
  criadoEm: timestamp("criado_em", { withTimezone: true }).notNull().defaultNow(),
  atualizadoEm: timestamp("atualizado_em", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [ index("idx_item_objeto").on(t.objetoId) ]);

export const controladorAquisicao = upde.table("controlador_aquisicao", {
  id: integer("id").generatedByDefaultAsIdentity().primaryKey(),
  nome: varchar("nome", { length: 150 }).notNull(),
  setorId: integer("setor_id").notNull().references(() => setor.id),
  ativo: boolean("ativo").notNull().default(true),
  criadoEm: timestamp("criado_em", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [ index("idx_controlador_setor").on(t.setorId) ]);

export const processo = upde.table("processo", {
  id: integer("id").generatedByDefaultAsIdentity().primaryKey(),
  numeroProcesso: varchar("numero_processo", { length: 20 }).notNull().unique(),
  objetoId: integer("objeto_id").notNull().references(() => objeto.id),
  dataAbertura: date("data_abertura").notNull(),
  tipoProcesso: varchar("tipo_processo", { length: 80 }),
  formaAquisicao: varchar("forma_aquisicao", { length: 80 }),
  controladorId: integer("controlador_id").references(() => controladorAquisicao.id),
  mesProgramado: smallint("mes_programado"),
  anoProgramado: smallint("ano_programado"),
  prazoDias: integer("prazo_dias"),
  dataFinal: date("data_final"),
  fracassado: boolean("fracassado").notNull().default(false),
  motivoFracasso: text("motivo_fracasso"),
  criadoEm: timestamp("criado_em", { withTimezone: true }).notNull().defaultNow(),
  atualizadoEm: timestamp("atualizado_em", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [
  index("idx_processo_objeto").on(t.objetoId),
  index("idx_processo_controlador").on(t.controladorId),
]);

export const processoItem = upde.table("processo_item", {
  processoId: integer("processo_id").notNull().references(() => processo.id, { onDelete: "cascade" }),
  itemId: integer("item_id").notNull().references(() => item.id),
  quantidade: numeric("quantidade", { precision: 12, scale: 2 }),
  criadoEm: timestamp("criado_em", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [
  primaryKey({ columns: [t.processoId, t.itemId] }),
  index("idx_procitem_item").on(t.itemId),
]);

export const tramitacao = upde.table("tramitacao", {
  id: bigint("id", { mode: "number" }).generatedByDefaultAsIdentity().primaryKey(),
  processoId: integer("processo_id").notNull().references(() => processo.id, { onDelete: "cascade" }),
  setorOrigemId: integer("setor_origem_id").references(() => setor.id),
  setorDestinoId: integer("setor_destino_id").notNull().references(() => setor.id),
  faseId: integer("fase_id").references(() => fase.id),
  responsavelId: integer("responsavel_id").notNull().references(() => usuario.id),
  atividade: text("atividade").notNull(),
  dataTramitacao: timestamp("data_tramitacao", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [
  index("idx_tramitacao_processo").on(t.processoId, t.dataTramitacao),
  index("idx_tramitacao_origem").on(t.setorOrigemId),
  index("idx_tramitacao_destino").on(t.setorDestinoId),
  index("idx_tramitacao_fase").on(t.faseId),
  index("idx_tramitacao_responsavel").on(t.responsavelId),
]);
