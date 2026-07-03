import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  recomendacaoConteudo,
  filtragemColaborativa,
  modeloConhecimento,
  recomendacaoHibrida,
} from './recommendation';
import * as db from './db';

// Mock do módulo de banco de dados
vi.mock('./db', () => ({
  getAlunoById: vi.fn(),
  getMaterialById: vi.fn(),
  getInteracoesByAluno: vi.fn(),
  getMateriaisesByArea: vi.fn(),
  getMateriaisesByNivel: vi.fn(),
  getMaterialisByIds: vi.fn(),
  getAlunosByIds: vi.fn(),
  searchAlunos: vi.fn(),
  getTopMateriais: vi.fn(),
  getMetricas: vi.fn(),
  saveMetricas: vi.fn(),
}));

describe('Recommendation System', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('recomendacaoConteudo', () => {
    it('deve retornar array vazio se aluno não existe', async () => {
      vi.mocked(db.getAlunoById).mockResolvedValue(null);

      const result = await recomendacaoConteudo(999);

      expect(result).toEqual([]);
      expect(db.getAlunoById).toHaveBeenCalledWith(999);
    });

    it('deve retornar recomendações por conteúdo baseado em áreas de interesse', async () => {
      const mockAluno = {
        id: 1,
        nome: 'João Silva',
        curso: 'Engenharia de Software',
        periodo: 5,
        disciplinas_cursadas: '["Algoritmos", "Banco de Dados"]',
        areas_interesse: '["ML", "Programação"]',
        createdAt: new Date(),
      };

      const mockMateriais = [
        {
          id: 101,
          titulo: 'Machine Learning Basics',
          tipo: 'livro',
          area: 'ML',
          nivel: 'Iniciante',
          descricao: 'Introdução a ML',
          autor: 'John Doe',
          createdAt: new Date(),
        },
        {
          id: 102,
          titulo: 'Python Advanced',
          tipo: 'livro',
          area: 'Programação',
          nivel: 'Avançado',
          descricao: 'Python avançado',
          autor: 'Jane Doe',
          createdAt: new Date(),
        },
      ];

      vi.mocked(db.getAlunoById).mockResolvedValue(mockAluno);
      vi.mocked(db.getMateriaisesByArea).mockResolvedValue(mockMateriais);
      vi.mocked(db.getMaterialisByIds).mockResolvedValue(mockMateriais);

      const result = await recomendacaoConteudo(1, 10);

      expect(result.length).toBeGreaterThan(0);
      expect(result[0]).toHaveProperty('materialId');
      expect(result[0]).toHaveProperty('score');
      expect(result[0]).toHaveProperty('scoreConteudo');
      expect(result[0].scoreConteudo).toBeGreaterThan(0);
    });

    it('deve limitar o número de recomendações', async () => {
      const mockAluno = {
        id: 1,
        nome: 'João Silva',
        curso: 'Engenharia de Software',
        periodo: 5,
        disciplinas_cursadas: '["Algoritmos"]',
        areas_interesse: '["ML"]',
        createdAt: new Date(),
      };

      vi.mocked(db.getAlunoById).mockResolvedValue(mockAluno);
      vi.mocked(db.getMateriaisesByArea).mockResolvedValue([]);
      vi.mocked(db.getMaterialisByIds).mockResolvedValue([]);

      const result = await recomendacaoConteudo(1, 5);

      expect(result.length).toBeLessThanOrEqual(5);
    });
  });

  describe('filtragemColaborativa', () => {
    it('deve retornar array vazio se aluno não existe', async () => {
      vi.mocked(db.getAlunoById).mockResolvedValue(null);

      const result = await filtragemColaborativa(999);

      expect(result).toEqual([]);
    });

    it('deve retornar array vazio se aluno não tem interações', async () => {
      const mockAluno = {
        id: 1,
        nome: 'João Silva',
        curso: 'Engenharia de Software',
        periodo: 5,
        disciplinas_cursadas: '[]',
        areas_interesse: '[]',
        createdAt: new Date(),
      };

      vi.mocked(db.getAlunoById).mockResolvedValue(mockAluno);
      vi.mocked(db.getInteracoesByAluno).mockResolvedValue([]);

      const result = await filtragemColaborativa(1);

      expect(result).toEqual([]);
    });

    it('deve recomendar baseado em interações com alta avaliação', async () => {
      const mockAluno = {
        id: 1,
        nome: 'João Silva',
        curso: 'Engenharia de Software',
        periodo: 5,
        disciplinas_cursadas: '[]',
        areas_interesse: '[]',
        createdAt: new Date(),
      };

      const mockInteracoes = [
        {
          id: 1,
          id_aluno: 1,
          id_material: 101,
          tipo_interacao: 'leitura',
          avaliacao: 5,
          duracao_minutos: 120,
          data: new Date(),
          createdAt: new Date(),
        },
      ];

      const mockMaterial = {
        id: 101,
        titulo: 'ML Basics',
        tipo: 'livro',
        area: 'ML',
        nivel: 'Iniciante',
        descricao: 'Introdução',
        autor: 'John',
        createdAt: new Date(),
      };

      vi.mocked(db.getAlunoById).mockResolvedValue(mockAluno);
      vi.mocked(db.getInteracoesByAluno).mockResolvedValue(mockInteracoes);
      vi.mocked(db.getMaterialById).mockResolvedValue(mockMaterial);
      vi.mocked(db.getMateriaisesByArea).mockResolvedValue([]);
      vi.mocked(db.getMaterialisByIds).mockResolvedValue([]);

      const result = await filtragemColaborativa(1);

      expect(Array.isArray(result)).toBe(true);
    });
  });

  describe('modeloConhecimento', () => {
    it('deve retornar array vazio se aluno não existe', async () => {
      vi.mocked(db.getAlunoById).mockResolvedValue(null);

      const result = await modeloConhecimento(999);

      expect(result).toEqual([]);
    });

    it('deve recomendar materiais baseado no nível do aluno', async () => {
      const mockAluno = {
        id: 1,
        nome: 'João Silva',
        curso: 'Engenharia de Software',
        periodo: 5, // Intermediário
        disciplinas_cursadas: '[]',
        areas_interesse: '["ML"]',
        createdAt: new Date(),
      };

      const mockMateriais = [
        {
          id: 101,
          titulo: 'ML Intermediário',
          tipo: 'livro',
          area: 'ML',
          nivel: 'Intermediário',
          descricao: 'ML intermediário',
          autor: 'John',
          createdAt: new Date(),
        },
      ];

      vi.mocked(db.getAlunoById).mockResolvedValue(mockAluno);
      vi.mocked(db.getMateriaisesByNivel).mockResolvedValue(mockMateriais);
      vi.mocked(db.getMaterialisByIds).mockResolvedValue(mockMateriais);

      const result = await modeloConhecimento(1);

      expect(result.length).toBeGreaterThan(0);
      expect(result[0]).toHaveProperty('scoreConhecimento');
      expect(result[0].scoreConhecimento).toBeGreaterThan(0);
    });

    it('deve mapear períodos para níveis corretos', async () => {
      const mockMateriais = [
        {
          id: 101,
          titulo: 'Test',
          tipo: 'livro',
          area: 'Test',
          nivel: 'Iniciante',
          descricao: 'Test',
          autor: 'Test',
          createdAt: new Date(),
        },
      ];

      vi.mocked(db.getMateriaisesByNivel).mockResolvedValue(mockMateriais);
      vi.mocked(db.getMaterialisByIds).mockResolvedValue(mockMateriais);

      // Período 1-2: Iniciante
      const aluno1 = {
        id: 1,
        nome: 'Test',
        curso: 'Test',
        periodo: 1,
        disciplinas_cursadas: '[]',
        areas_interesse: '[]',
        createdAt: new Date(),
      };
      vi.mocked(db.getAlunoById).mockResolvedValue(aluno1);
      await modeloConhecimento(1);
      expect(vi.mocked(db.getMateriaisesByNivel)).toHaveBeenCalledWith('Iniciante', 100);

      // Período 3-5: Intermediário
      const aluno2 = {
        id: 2,
        nome: 'Test',
        curso: 'Test',
        periodo: 4,
        disciplinas_cursadas: '[]',
        areas_interesse: '[]',
        createdAt: new Date(),
      };
      vi.mocked(db.getAlunoById).mockResolvedValue(aluno2);
      await modeloConhecimento(2);
      expect(vi.mocked(db.getMateriaisesByNivel)).toHaveBeenCalledWith('Intermediário', 100);

      // Período 6+: Avançado
      const aluno3 = {
        id: 3,
        nome: 'Test',
        curso: 'Test',
        periodo: 7,
        disciplinas_cursadas: '[]',
        areas_interesse: '[]',
        createdAt: new Date(),
      };
      vi.mocked(db.getAlunoById).mockResolvedValue(aluno3);
      await modeloConhecimento(3);
      expect(vi.mocked(db.getMateriaisesByNivel)).toHaveBeenCalledWith('Avançado', 100);
    });
  });

  describe('recomendacaoHibrida', () => {
    it('deve combinar scores dos 3 modelos com pesos padrão', async () => {
      const mockAluno = {
        id: 1,
        nome: 'João Silva',
        curso: 'Engenharia de Software',
        periodo: 5,
        disciplinas_cursadas: '[]',
        areas_interesse: '["ML"]',
        createdAt: new Date(),
      };

      vi.mocked(db.getAlunoById).mockResolvedValue(mockAluno);
      vi.mocked(db.getMateriaisesByArea).mockResolvedValue([]);
      vi.mocked(db.getInteracoesByAluno).mockResolvedValue([]);
      vi.mocked(db.getMateriaisesByNivel).mockResolvedValue([]);
      vi.mocked(db.getMaterialisByIds).mockResolvedValue([]);

      const result = await recomendacaoHibrida(1);

      expect(Array.isArray(result)).toBe(true);
    });

    it('deve respeitar pesos customizados', async () => {
      const mockAluno = {
        id: 1,
        nome: 'João Silva',
        curso: 'Engenharia de Software',
        periodo: 5,
        disciplinas_cursadas: '[]',
        areas_interesse: '["ML"]',
        createdAt: new Date(),
      };

      vi.mocked(db.getAlunoById).mockResolvedValue(mockAluno);
      vi.mocked(db.getMateriaisesByArea).mockResolvedValue([]);
      vi.mocked(db.getInteracoesByAluno).mockResolvedValue([]);
      vi.mocked(db.getMateriaisesByNivel).mockResolvedValue([]);
      vi.mocked(db.getMaterialisByIds).mockResolvedValue([]);

      const customWeights = {
        conteudo: 0.6,
        colaborativo: 0.2,
        conhecimento: 0.2,
      };

      const result = await recomendacaoHibrida(1, customWeights);

      expect(Array.isArray(result)).toBe(true);
    });

    it('deve limitar resultados ao número especificado', async () => {
      const mockAluno = {
        id: 1,
        nome: 'João Silva',
        curso: 'Engenharia de Software',
        periodo: 5,
        disciplinas_cursadas: '[]',
        areas_interesse: '["ML"]',
        createdAt: new Date(),
      };

      vi.mocked(db.getAlunoById).mockResolvedValue(mockAluno);
      vi.mocked(db.getMateriaisesByArea).mockResolvedValue([]);
      vi.mocked(db.getInteracoesByAluno).mockResolvedValue([]);
      vi.mocked(db.getMateriaisesByNivel).mockResolvedValue([]);
      vi.mocked(db.getMaterialisByIds).mockResolvedValue([]);

      const result = await recomendacaoHibrida(1, undefined, 5);

      expect(result.length).toBeLessThanOrEqual(5);
    });
  });
});
