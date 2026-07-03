const API_BASE_URL = "http://localhost:8000/api";

export async function fetchAlunoPerfil(id: number) {
  const res = await fetch(`${API_BASE_URL}/alunos/${id}`);
  if (!res.ok) throw new Error("Failed to fetch aluno");
  return res.json();
}

export async function fetchAlunoHistorico(alunoId: number, limit: number = 100) {
  const res = await fetch(`${API_BASE_URL}/alunos/${alunoId}/historico?limit=${limit}`);
  if (!res.ok) throw new Error("Failed to fetch historico");
  return res.json();
}

export async function fetchBuscarAlunos(query: string, limit: number = 20) {
  const res = await fetch(`${API_BASE_URL}/alunos/buscar/?query=${query}&limit=${limit}`);
  if (!res.ok) throw new Error("Failed to fetch alunos");
  return res.json();
}

export async function fetchRecomendacaoHibrida(alunoId: number, limit: number = 15, weights?: any) {
  const body = weights || { conteudo: 0.4, colaborativo: 0.3, conhecimento: 0.3 };
  const res = await fetch(`${API_BASE_URL}/recomendacao/hibrida/${alunoId}?limit=${limit}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error("Failed to fetch recomendacoes");
  return res.json();
}

export async function fetchMateriaisPorArea(area: string, limit: number = 50) {
  const res = await fetch(`${API_BASE_URL}/materiais/area/${area}?limit=${limit}`);
  if (!res.ok) throw new Error("Failed to fetch materiais");
  return res.json();
}

export async function fetchMateriaisPorNivel(nivel: string, limit: number = 50) {
  const res = await fetch(`${API_BASE_URL}/materiais/nivel/${nivel}?limit=${limit}`);
  if (!res.ok) throw new Error("Failed to fetch materiais");
  return res.json();
}

export async function fetchTopMateriais(limit: number = 20) {
  const res = await fetch(`${API_BASE_URL}/materiais/top?limit=${limit}`);
  if (!res.ok) throw new Error("Failed to fetch materiais");
  return res.json();
}

export async function fetchMetricas(modelo: string) {
  const response = await fetch(`${API_BASE_URL}/metricas/${modelo}`);
  if (!response.ok) return null;
  return response.json();
}

export async function saveInteracao(data: {
  id_aluno: number;
  id_material: number;
  tipo_interacao: string;
  avaliacao?: number;
  duracao_minutos?: number;
}) {
  const response = await fetch(`${API_BASE_URL}/interacoes`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error("Falha ao salvar interação");
  return response.json();
}
