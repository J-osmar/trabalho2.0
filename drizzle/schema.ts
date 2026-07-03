import { int, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// Tabela de Alunos
export const alunos = mysqlTable("alunos", {
  id: int("id").primaryKey(),
  nome: varchar("nome", { length: 255 }).notNull(),
  curso: varchar("curso", { length: 255 }).notNull(),
  periodo: int("periodo").notNull(),
  disciplinas_cursadas: text("disciplinas_cursadas"), // JSON array
  areas_interesse: text("areas_interesse"), // JSON array
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

// Tabela de Materiais Didáticos
export const materiais = mysqlTable("materiais", {
  id: int("id").primaryKey(),
  titulo: varchar("titulo", { length: 500 }).notNull(),
  tipo: varchar("tipo", { length: 50 }).notNull(), // livro, artigo, vídeo
  area: varchar("area", { length: 100 }).notNull(),
  nivel: varchar("nivel", { length: 50 }).notNull(), // Iniciante, Intermediário, Avançado
  descricao: text("descricao"),
  autor: varchar("autor", { length: 255 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

// Tabela de Interações
export const interacoes = mysqlTable("interacoes", {
  id: int("id").primaryKey(),
  id_aluno: int("id_aluno").notNull(),
  id_material: int("id_material").notNull(),
  tipo_interacao: varchar("tipo_interacao", { length: 50 }).notNull(), // visualizacao, leitura, download
  avaliacao: int("avaliacao"), // 1-5
  duracao_minutos: int("duracao_minutos"),
  data: timestamp("data").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

// Tabela de Métricas de Avaliação
export const metricas = mysqlTable("metricas", {
  id: int("id").autoincrement().primaryKey(),
  modelo: varchar("modelo", { length: 50 }).notNull(), // conteudo, colaborativo, conhecimento, hibrido
  precisao: text("precisao"), // JSON com valores por período/curso
  recall: text("recall"),
  f1_score: text("f1_score"),
  data_calculo: timestamp("data_calculo").defaultNow().notNull(),
});

// Tipos exportados
export type Aluno = typeof alunos.$inferSelect;
export type InsertAluno = typeof alunos.$inferInsert;

export type Material = typeof materiais.$inferSelect;
export type InsertMaterial = typeof materiais.$inferInsert;

export type Interacao = typeof interacoes.$inferSelect;
export type InsertInteracao = typeof interacoes.$inferInsert;

export type Metrica = typeof metricas.$inferSelect;
export type InsertMetrica = typeof metricas.$inferInsert;