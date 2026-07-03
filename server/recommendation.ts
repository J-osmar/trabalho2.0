/**
 * Módulo de Recomendação Híbrido
 * Implementa 3 modelos: Conteúdo, Colaborativo e Conhecimento
 */

import {
  getAlunoById,
  getMaterialById,
  getInteracoesByAluno,
  getMateriaisesByArea,
  getMateriaisesByNivel,
  getMaterialisByIds,
  getAlunosByIds,
} from './db';

export interface RecommendationScore {
  materialId: number;
  titulo: string;
  tipo: string;
  area: string;
  nivel: string;
  autor: string;
  descricao?: string;
  score: number;
  scoreConteudo: number;
  scoreColaborativo: number;
  scoreConhecimento: number;
}

// ============================================================================
// 1. RECOMENDAÇÃO POR CONTEÚDO
// ============================================================================

/**
 * Recomenda materiais baseado em similaridade de conteúdo
 * com as áreas de interesse e disciplinas do aluno
 */
export async function recomendacaoConteudo(
  alunoId: number,
  limit: number = 10
): Promise<RecommendationScore[]> {
  const aluno = await getAlunoById(alunoId);
  if (!aluno) return [];

  try {
    const areasInteresse = JSON.parse(aluno.areas_interesse || '[]');
    const disciplinas = JSON.parse(aluno.disciplinas_cursadas || '[]');

    const materaisRecomendados: Map<number, number> = new Map();

    // Buscar materiais em cada área de interesse
    for (const area of areasInteresse) {
      const materiais = await getMateriaisesByArea(area.trim(), 100);
      for (const material of materiais) {
        const score = materaisRecomendados.get(material.id) || 0;
        materaisRecomendados.set(material.id, score + 0.5);
      }
    }

    // Converter para array e ordenar
    const recommendations = Array.from(materaisRecomendados.entries())
      .map(([materialId, score]) => ({
        materialId,
        score: Math.min(score, 1.0), // Normalizar entre 0 e 1
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, limit);

    // Enriquecer com dados dos materiais
    const materialIds = recommendations.map((r) => r.materialId);
    const materiaisData = await getMaterialisByIds(materialIds);
    const materiaisMap = new Map(materiaisData.map((m) => [m.id, m]));

    return recommendations
      .map((rec) => {
        const material = materiaisMap.get(rec.materialId);
        return {
          materialId: rec.materialId,
          titulo: material?.titulo || '',
          tipo: material?.tipo || '',
          area: material?.area || '',
          nivel: material?.nivel || '',
          autor: material?.autor || '',
          score: rec.score,
          scoreConteudo: rec.score,
          scoreColaborativo: 0,
          scoreConhecimento: 0,
        };
      })
      .filter((r) => r.titulo);
  } catch (error) {
    console.error('Erro em recomendação por conteúdo:', error);
    return [];
  }
}

// ============================================================================
// 2. FILTRAGEM COLABORATIVA
// ============================================================================

/**
 * Recomenda materiais baseado em comportamento de usuários similares
 * Encontra alunos com padrões de interação similares e recomenda
 * materiais que eles avaliaram bem
 */
export async function filtragemColaborativa(
  alunoId: number,
  limit: number = 10
): Promise<RecommendationScore[]> {
  const aluno = await getAlunoById(alunoId);
  if (!aluno) return [];

  try {
    // Obter interações do aluno
    const interacoesAluno = await getInteracoesByAluno(alunoId, 100);
    if (interacoesAluno.length === 0) return [];

    // Criar perfil do aluno (materiais que interagiu)
    const materiaisInteragidos = new Set(
      interacoesAluno.map((i) => i.id_material)
    );

    // Simular busca de usuários similares
    // Em produção, isso seria mais sofisticado com clustering
    const materiaisRecomendados: Map<number, number> = new Map();

    // Para cada material que o aluno interagiu bem (avaliação >= 4)
    for (const interacao of interacoesAluno) {
      if (interacao.avaliacao && interacao.avaliacao >= 4) {
        // Buscar outros materiais da mesma área
        const material = await getMaterialById(interacao.id_material);
        if (material) {
          const materiaisArea = await getMateriaisesByArea(material.area, 50);
          for (const mat of materiaisArea) {
            if (!materiaisInteragidos.has(mat.id)) {
              const score = materiaisRecomendados.get(mat.id) || 0;
              materiaisRecomendados.set(mat.id, score + 0.3);
            }
          }
        }
      }
    }

    // Converter para array e ordenar
    const recommendations = Array.from(materiaisRecomendados.entries())
      .map(([materialId, score]) => ({
        materialId,
        score: Math.min(score, 1.0),
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, limit);

    // Enriquecer com dados dos materiais
    const materialIds = recommendations.map((r) => r.materialId);
    const materiaisData = await getMaterialisByIds(materialIds);
    const materiaisMap = new Map(materiaisData.map((m) => [m.id, m]));

    return recommendations
      .map((rec) => {
        const material = materiaisMap.get(rec.materialId);
        return {
          materialId: rec.materialId,
          titulo: material?.titulo || '',
          tipo: material?.tipo || '',
          area: material?.area || '',
          nivel: material?.nivel || '',
          autor: material?.autor || '',
          score: rec.score,
          scoreConteudo: 0,
          scoreColaborativo: rec.score,
          scoreConhecimento: 0,
        };
      })
      .filter((r) => r.titulo);
  } catch (error) {
    console.error('Erro em filtragem colaborativa:', error);
    return [];
  }
}

// ============================================================================
// 3. MODELO DE CONHECIMENTO
// ============================================================================

/**
 * Recomenda materiais baseado no nível e período do aluno
 * Sugere materiais progressivos: iniciante → intermediário → avançado
 */
export async function modeloConhecimento(
  alunoId: number,
  limit: number = 10
): Promise<RecommendationScore[]> {
  const aluno = await getAlunoById(alunoId);
  if (!aluno) return [];

  try {
    const materiaisRecomendados: Map<number, number> = new Map();

    // Determinar nível sugerido baseado no período
    let nivelSugerido = 'Iniciante';
    if (aluno.periodo >= 3 && aluno.periodo < 6) {
      nivelSugerido = 'Intermediário';
    } else if (aluno.periodo >= 6) {
      nivelSugerido = 'Avançado';
    }

    // Buscar materiais no nível sugerido
    const materiais = await getMateriaisesByNivel(nivelSugerido, 100);
    for (const material of materiais) {
      // Dar preferência a materiais nas áreas de interesse
      const areasInteresse = JSON.parse(aluno.areas_interesse || '[]');
      const score = areasInteresse.some(
        (area: string) => area.trim() === material.area
      )
        ? 0.7
        : 0.4;
      materiaisRecomendados.set(material.id, score);
    }

    // Se houver poucas recomendações, buscar nível adjacente
    if (materiaisRecomendados.size < limit / 2) {
      const nivelAdjacente =
        aluno.periodo < 3
          ? 'Intermediário'
          : aluno.periodo < 6
            ? 'Avançado'
            : 'Intermediário';

      const materiaisAdjacentes = await getMateriaisesByNivel(
        nivelAdjacente,
        50
      );
      for (const material of materiaisAdjacentes) {
        if (!materiaisRecomendados.has(material.id)) {
          const areasInteresse = JSON.parse(aluno.areas_interesse || '[]');
          const score = areasInteresse.some(
            (area: string) => area.trim() === material.area
          )
            ? 0.5
            : 0.2;
          materiaisRecomendados.set(material.id, score);
        }
      }
    }

    // Converter para array e ordenar
    const recommendations = Array.from(materiaisRecomendados.entries())
      .map(([materialId, score]) => ({
        materialId,
        score: Math.min(score, 1.0),
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, limit);

    // Enriquecer com dados dos materiais
    const materialIds = recommendations.map((r) => r.materialId);
    const materiaisData = await getMaterialisByIds(materialIds);
    const materiaisMap = new Map(materiaisData.map((m) => [m.id, m]));

    return recommendations
      .map((rec) => {
        const material = materiaisMap.get(rec.materialId);
        return {
          materialId: rec.materialId,
          titulo: material?.titulo || '',
          tipo: material?.tipo || '',
          area: material?.area || '',
          nivel: material?.nivel || '',
          autor: material?.autor || '',
          score: rec.score,
          scoreConteudo: 0,
          scoreColaborativo: 0,
          scoreConhecimento: rec.score,
        };
      })
      .filter((r) => r.titulo);
  } catch (error) {
    console.error('Erro em modelo de conhecimento:', error);
    return [];
  }
}

// ============================================================================
// 4. RECOMENDAÇÃO HÍBRIDA
// ============================================================================

export interface HybridWeights {
  conteudo: number;
  colaborativo: number;
  conhecimento: number;
}

/**
 * Combina os 3 modelos com pesos configuráveis
 * Pesos padrão: 0.4 (conteúdo), 0.3 (colaborativo), 0.3 (conhecimento)
 */
export async function recomendacaoHibrida(
  alunoId: number,
  weights: HybridWeights = {
    conteudo: 0.4,
    colaborativo: 0.3,
    conhecimento: 0.3,
  },
  limit: number = 15
): Promise<RecommendationScore[]> {
  try {
    // Obter recomendações de cada modelo
    const [recsConteudo, recsColaborativo, recsConhecimento] = await Promise.all(
      [
        recomendacaoConteudo(alunoId, limit * 2),
        filtragemColaborativa(alunoId, limit * 2),
        modeloConhecimento(alunoId, limit * 2),
      ]
    );

    // Combinar scores com pesos
    const combinedScores: Map<number, RecommendationScore> = new Map();

    // Processar recomendações de conteúdo
    for (const rec of recsConteudo) {
      const score = rec.scoreConteudo * weights.conteudo;
      const existing = combinedScores.get(rec.materialId);
      if (existing) {
        existing.score += score;
        existing.scoreConteudo = rec.scoreConteudo;
      } else {
        combinedScores.set(rec.materialId, {
          ...rec,
          score,
          scoreConteudo: rec.scoreConteudo,
        });
      }
    }

    // Processar recomendações colaborativas
    for (const rec of recsColaborativo) {
      const score = rec.scoreColaborativo * weights.colaborativo;
      const existing = combinedScores.get(rec.materialId);
      if (existing) {
        existing.score += score;
        existing.scoreColaborativo = rec.scoreColaborativo;
      } else {
        combinedScores.set(rec.materialId, {
          ...rec,
          score,
          scoreColaborativo: rec.scoreColaborativo,
        });
      }
    }

    // Processar recomendações de conhecimento
    for (const rec of recsConhecimento) {
      const score = rec.scoreConhecimento * weights.conhecimento;
      const existing = combinedScores.get(rec.materialId);
      if (existing) {
        existing.score += score;
        existing.scoreConhecimento = rec.scoreConhecimento;
      } else {
        combinedScores.set(rec.materialId, {
          ...rec,
          score,
          scoreConhecimento: rec.scoreConhecimento,
        });
      }
    }

    // Ordenar e retornar top N
    return Array.from(combinedScores.values())
      .sort((a, b) => b.score - a.score)
      .slice(0, limit);
  } catch (error) {
    console.error('Erro em recomendação híbrida:', error);
    return [];
  }
}
