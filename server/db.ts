import { eq, and, inArray } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, alunos, materiais, interacoes, metricas } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// ============================================================================
// Funções de Recomendação
// ============================================================================

export async function getAlunoById(alunoId: number) {
  const db = await getDb();
  if (!db) return null;

  const result = await db.select().from(alunos).where(eq(alunos.id, alunoId)).limit(1);
  return result.length > 0 ? result[0] : null;
}

export async function getMaterialById(materialId: number) {
  const db = await getDb();
  if (!db) return null;

  const result = await db.select().from(materiais).where(eq(materiais.id, materialId)).limit(1);
  return result.length > 0 ? result[0] : null;
}

export async function getInteracoesByAluno(alunoId: number, limit: number = 100) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(interacoes)
    .where(eq(interacoes.id_aluno, alunoId))
    .limit(limit);
}

export async function getMateriaisesByArea(area: string, limit: number = 50) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(materiais)
    .where(eq(materiais.area, area))
    .limit(limit);
}

export async function getMateriaisesByNivel(nivel: string, limit: number = 50) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(materiais)
    .where(eq(materiais.nivel, nivel))
    .limit(limit);
}

export async function getTopMateriais(limit: number = 20) {
  const db = await getDb();
  if (!db) return [];

  // Retorna materiais com mais interações
  try {
    const result = await db.execute(
      `SELECT m.*, COUNT(i.id) as total_interacoes 
       FROM materiais m 
       LEFT JOIN interacoes i ON m.id = i.id_material 
       GROUP BY m.id 
       ORDER BY total_interacoes DESC 
       LIMIT ${limit}`
    );
    return result as any[];
  } catch (error) {
    console.error('Erro ao buscar top materiais:', error);
    return [];
  }
}

export async function getMaterialisByIds(ids: number[]) {
  const db = await getDb();
  if (!db) return [];

  if (ids.length === 0) return [];

  return await db
    .select()
    .from(materiais)
    .where(inArray(materiais.id, ids))
    .limit(100);
}

export async function getAlunosByIds(ids: number[]) {
  const db = await getDb();
  if (!db) return [];

  if (ids.length === 0) return [];

  return await db
    .select()
    .from(alunos)
    .where(inArray(alunos.id, ids))
    .limit(100);
}

export async function searchAlunos(query: string, limit: number = 20) {
  const db = await getDb();
  if (!db) return [];

  // Busca por nome ou ID
  const isNumeric = /^\d+$/.test(query);

  if (isNumeric) {
    const id = parseInt(query);
    const result = await db.select().from(alunos).where(eq(alunos.id, id)).limit(1);
    return result;
  }

  // Busca por nome (case-insensitive)
  try {
    const result = await db.execute(
      `SELECT * FROM alunos WHERE LOWER(nome) LIKE '%${query.toLowerCase()}%' LIMIT ${limit}`
    );
    return result as any[];
  } catch (error) {
    console.error('Erro ao buscar alunos:', error);
    return [];
  }
}

export async function getMetricas(modelo: string) {
  const db = await getDb();
  if (!db) return null;

  const result = await db
    .select()
    .from(metricas)
    .where(eq(metricas.modelo, modelo))
    .orderBy(metricas.data_calculo)
    .limit(1);

  return result.length > 0 ? result[0] : null;
}

export async function saveMetricas(
  modelo: string,
  precisao: Record<string, number>,
  recall: Record<string, number>,
  f1_score: Record<string, number>
) {
  const db = await getDb();
  if (!db) return null;

  return await db.insert(metricas).values({
    modelo,
    precisao: JSON.stringify(precisao),
    recall: JSON.stringify(recall),
    f1_score: JSON.stringify(f1_score),
  });
}

// TODO: add feature queries here as your schema grows.
