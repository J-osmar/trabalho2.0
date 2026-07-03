import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useQuery } from "@tanstack/react-query";
import { fetchBuscarAlunos, fetchAlunoPerfil, fetchRecomendacaoHibrida, fetchTopMateriais, fetchMetricas } from "@/lib/api";
import { useState } from "react";
import { Link } from "wouter";
import { BookOpen, Search, BarChart3, Users } from "lucide-react";

export default function AdminPanel() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedAlunoId, setSelectedAlunoId] = useState<number | null>(null);

  // Queries
  const buscaAlunosQuery = useQuery({
    queryKey: ["buscaAlunos", searchQuery],
    queryFn: () => searchQuery ? fetchBuscarAlunos(searchQuery, 20) : null,
    enabled: !!searchQuery,
  });

  const perfilAlunoQuery = useQuery({
    queryKey: ["perfil", selectedAlunoId],
    queryFn: () => selectedAlunoId ? fetchAlunoPerfil(selectedAlunoId) : null,
    enabled: !!selectedAlunoId,
  });

  const recomendacoesAlunoQuery = useQuery({
    queryKey: ["recomendacoes", selectedAlunoId],
    queryFn: () => selectedAlunoId ? fetchRecomendacaoHibrida(selectedAlunoId, 10) : null,
    enabled: !!selectedAlunoId,
  });

  const topMateriaisQuery = useQuery({
    queryKey: ["topMateriais"],
    queryFn: () => fetchTopMateriais(10),
  });

  const metricasQuery = useQuery({
    queryKey: ["metricas", "hibrido"],
    queryFn: () => fetchMetricas("hibrido"),
  });

  const alunos = buscaAlunosQuery?.data || [];

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <Link href="/" className="flex items-center gap-2 hover:opacity-80">
            <BookOpen className="w-8 h-8 text-blue-600" />
            <span className="text-2xl font-bold text-slate-900">EduRec</span>
          </Link>
          <nav className="flex items-center gap-6">
            <Link href="/dashboard" className="text-slate-600 hover:text-slate-900">Dashboard</Link>
            <Link href="/catalogo" className="text-slate-600 hover:text-slate-900">Catálogo</Link>
          </nav>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-4xl font-bold text-slate-900 mb-8">Painel Administrativo</h1>

        <Tabs defaultValue="metricas" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="metricas">Métricas</TabsTrigger>
            <TabsTrigger value="alunos">Buscar Alunos</TabsTrigger>
            <TabsTrigger value="materiais">Top Materiais</TabsTrigger>
          </TabsList>

          {/* Métricas Tab */}
          <TabsContent value="metricas" className="space-y-6">
            <div className="grid md:grid-cols-3 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BarChart3 className="w-5 h-5 text-blue-600" />
                    Precisão
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {metricasQuery.isLoading ? (
                    <div className="h-16 flex items-center justify-center">
                      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
                    </div>
                  ) : metricasQuery.data?.precisao ? (
                    <div>
                      <p className="text-3xl font-bold text-slate-900">
                        {(
                          Object.values(JSON.parse(metricasQuery.data.precisao as string)).reduce(
                            (a: number, b: any) => a + b,
                            0
                          ) /
                          Object.keys(JSON.parse(metricasQuery.data.precisao as string)).length
                        ).toFixed(2)}
                      </p>
                      <p className="text-sm text-slate-600 mt-2">Média de precisão</p>
                    </div>
                  ) : (
                    <p className="text-slate-600">Sem dados</p>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BarChart3 className="w-5 h-5 text-green-600" />
                    Recall
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {metricasQuery.isLoading ? (
                    <div className="h-16 flex items-center justify-center">
                      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-green-600"></div>
                    </div>
                  ) : metricasQuery.data?.recall ? (
                    <div>
                      <p className="text-3xl font-bold text-slate-900">
                        {(
                          Object.values(JSON.parse(metricasQuery.data.recall as string)).reduce(
                            (a: number, b: any) => a + b,
                            0
                          ) /
                          Object.keys(JSON.parse(metricasQuery.data.recall as string)).length
                        ).toFixed(2)}
                      </p>
                      <p className="text-sm text-slate-600 mt-2">Média de recall</p>
                    </div>
                  ) : (
                    <p className="text-slate-600">Sem dados</p>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BarChart3 className="w-5 h-5 text-purple-600" />
                    F1-Score
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {metricasQuery.isLoading ? (
                    <div className="h-16 flex items-center justify-center">
                      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-purple-600"></div>
                    </div>
                  ) : metricasQuery.data?.f1_score ? (
                    <div>
                      <p className="text-3xl font-bold text-slate-900">
                        {(
                          Object.values(JSON.parse(metricasQuery.data.f1_score as string)).reduce(
                            (a: number, b: any) => a + b,
                            0
                          ) /
                          Object.keys(JSON.parse(metricasQuery.data.f1_score as string)).length
                        ).toFixed(2)}
                      </p>
                      <p className="text-sm text-slate-600 mt-2">Média de F1-Score</p>
                    </div>
                  ) : (
                    <p className="text-slate-600">Sem dados</p>
                  )}
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Detalhes das Métricas</CardTitle>
                <CardDescription>Métricas offline por curso/período</CardDescription>
              </CardHeader>
              <CardContent>
                {metricasQuery.isLoading ? (
                  <div className="text-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                  </div>
                ) : metricasQuery.data ? (
                  <div className="space-y-4">
                    <div>
                      <h4 className="font-semibold text-slate-900 mb-2">Precisão por Período</h4>
                      <div className="bg-slate-50 p-4 rounded-lg">
                        <pre className="text-xs text-slate-600 overflow-auto">
                          {JSON.stringify(
                            JSON.parse(metricasQuery.data.precisao as string),
                            null,
                            2
                          )}
                        </pre>
                      </div>
                    </div>
                    <div>
                      <h4 className="font-semibold text-slate-900 mb-2">Recall por Período</h4>
                      <div className="bg-slate-50 p-4 rounded-lg">
                        <pre className="text-xs text-slate-600 overflow-auto">
                          {JSON.stringify(
                            JSON.parse(metricasQuery.data.recall as string),
                            null,
                            2
                          )}
                        </pre>
                      </div>
                    </div>
                    <div>
                      <h4 className="font-semibold text-slate-900 mb-2">F1-Score por Período</h4>
                      <div className="bg-slate-50 p-4 rounded-lg">
                        <pre className="text-xs text-slate-600 overflow-auto">
                          {JSON.stringify(
                            JSON.parse(metricasQuery.data.f1_score as string),
                            null,
                            2
                          )}
                        </pre>
                      </div>
                    </div>
                  </div>
                ) : (
                  <p className="text-slate-600">Nenhuma métrica disponível</p>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Buscar Alunos Tab */}
          <TabsContent value="alunos" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Buscar Alunos</CardTitle>
                <CardDescription>Procure por ID ou nome para visualizar recomendações</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex gap-2">
                  <div className="flex-1 relative">
                    <Search className="absolute left-3 top-3 w-5 h-5 text-slate-400" />
                    <Input
                      placeholder="Digite ID ou nome do aluno..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>

                {buscaAlunosQuery?.isLoading ? (
                  <div className="text-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                  </div>
                ) : alunos.length > 0 ? (
                  <div className="space-y-2">
                    {alunos.map((aluno: any, idx: number) => (
                      <button
                        key={idx}
                        onClick={() => setSelectedAlunoId(aluno.id)}
                        className={`w-full text-left p-4 border rounded-lg transition ${
                          selectedAlunoId === aluno.id
                            ? "border-blue-500 bg-blue-50"
                            : "border-slate-200 hover:border-slate-300"
                        }`}
                      >
                        <p className="font-semibold text-slate-900">{aluno.nome}</p>
                        <p className="text-sm text-slate-600">
                          {aluno.curso} • Período {aluno.periodo}
                        </p>
                      </button>
                    ))}
                  </div>
                ) : searchQuery ? (
                  <p className="text-center text-slate-600 py-8">Nenhum aluno encontrado</p>
                ) : (
                  <p className="text-center text-slate-600 py-8">
                    Digite um ID ou nome para buscar
                  </p>
                )}
              </CardContent>
            </Card>

            {/* Recomendações do Aluno Selecionado */}
            {selectedAlunoId && (
              <>
                {perfilAlunoQuery?.isLoading ? (
                  <div className="text-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                  </div>
                ) : perfilAlunoQuery?.data ? (
                  <Card>
                    <CardHeader>
                      <CardTitle>{perfilAlunoQuery.data.nome}</CardTitle>
                      <CardDescription>
                        {perfilAlunoQuery.data.curso} • Período {perfilAlunoQuery.data.periodo}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="grid md:grid-cols-2 gap-6 mb-6">
                        <div>
                          <h4 className="font-semibold text-slate-900 mb-2">Disciplinas</h4>
                          <div className="flex flex-wrap gap-2">
                            {JSON.parse(perfilAlunoQuery.data.disciplinas_cursadas || '[]').map(
                              (d: string, i: number) => (
                                <span
                                  key={i}
                                  className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs"
                                >
                                  {d.trim()}
                                </span>
                              )
                            )}
                          </div>
                        </div>
                        <div>
                          <h4 className="font-semibold text-slate-900 mb-2">Áreas de Interesse</h4>
                          <div className="flex flex-wrap gap-2">
                            {JSON.parse(perfilAlunoQuery.data.areas_interesse || '[]').map(
                              (a: string, i: number) => (
                                <span
                                  key={i}
                                  className="px-2 py-1 bg-indigo-100 text-indigo-700 rounded text-xs"
                                >
                                  {a.trim()}
                                </span>
                              )
                            )}
                          </div>
                        </div>
                      </div>

                      <h4 className="font-semibold text-slate-900 mb-3">Recomendações Híbridas</h4>
                      {recomendacoesAlunoQuery?.isLoading ? (
                        <div className="text-center py-4">
                          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600 mx-auto"></div>
                        </div>
                      ) : recomendacoesAlunoQuery?.data && recomendacoesAlunoQuery.data.length > 0 ? (
                        <div className="space-y-3">
                          {recomendacoesAlunoQuery.data.map((rec, idx) => (
                            <div key={idx} className="p-3 border border-slate-200 rounded-lg">
                              <p className="font-medium text-slate-900">{rec.titulo}</p>
                              <p className="text-xs text-slate-600">
                                {rec.tipo} • {rec.area} • {rec.nivel}
                              </p>
                              <p className="text-xs text-slate-600 mt-1">
                                Score: {(rec.score * 100).toFixed(0)}%
                              </p>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-slate-600">Nenhuma recomendação disponível</p>
                      )}
                    </CardContent>
                  </Card>
                ) : null}
              </>
            )}
          </TabsContent>

          {/* Top Materiais Tab */}
          <TabsContent value="materiais" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-blue-600" />
                  Top 10 Materiais Mais Recomendados
                </CardTitle>
              </CardHeader>
              <CardContent>
                {topMateriaisQuery.isLoading ? (
                  <div className="text-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                  </div>
                ) : topMateriaisQuery.data && topMateriaisQuery.data.length > 0 ? (
                  <div className="space-y-3">
                    {topMateriaisQuery.data.map((material: any, idx: number) => (
                      <div key={idx} className="p-4 border border-slate-200 rounded-lg hover:bg-slate-50">
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <p className="font-semibold text-slate-900">{material.titulo}</p>
                            <p className="text-sm text-slate-600">
                              {material.tipo} • {material.area} • {material.nivel}
                            </p>
                            <p className="text-xs text-slate-500 mt-1">Autor: {material.autor}</p>
                          </div>
                          {material.total_interacoes && (
                            <div className="text-right">
                              <p className="text-2xl font-bold text-blue-600">
                                {material.total_interacoes}
                              </p>
                              <p className="text-xs text-slate-600">interações</p>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-center text-slate-600 py-8">Nenhum material disponível</p>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
