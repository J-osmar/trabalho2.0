import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { fetchAlunoPerfil, fetchAlunoHistorico, fetchRecomendacaoHibrida, saveInteracao } from "@/lib/api";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Link } from "wouter";
import { BookOpen, TrendingUp, Clock, Star } from "lucide-react";
import { toast } from "sonner";

export default function DashboardAluno() {
  const { user } = useAuth();
  const [alunoId] = useState(user?.id || 1);
  const [weights, setWeights] = useState({ conteudo: 0.4, colaborativo: 0.3, conhecimento: 0.3 });

  // Queries
  const perfilQuery = useQuery({
    queryKey: ["perfil", alunoId],
    queryFn: () => fetchAlunoPerfil(alunoId),
  });

  const historicoQuery = useQuery({
    queryKey: ["historico", alunoId],
    queryFn: () => fetchAlunoHistorico(alunoId, 50),
  });

  const recomendacaoHibridaQuery = useQuery({
    queryKey: ["recomendacoes", alunoId, weights],
    queryFn: () => fetchRecomendacaoHibrida(alunoId, 15, weights),
  });
  const queryClient = useQueryClient();
  const rateMutation = useMutation({
    mutationFn: saveInteracao,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["historico", alunoId] });
      queryClient.invalidateQueries({ queryKey: ["recomendacoes", alunoId] });
    },
  });

  const handleRate = (materialId: number, rating: number) => {
    rateMutation.mutate({
      id_aluno: alunoId,
      id_material: materialId,
      tipo_interacao: "avaliacao",
      avaliacao: rating,
    });
  };
  if (perfilQuery.isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-slate-600">Carregando perfil...</p>
        </div>
      </div>
    );
  }

  const perfil = perfilQuery.data;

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
            <Link href="/catalogo" className="text-slate-600 hover:text-slate-900">Catálogo</Link>
            <span className="text-slate-600">{user?.name}</span>
          </nav>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Perfil Section */}
        {perfil && (
          <Card className="mb-8 bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
            <CardHeader>
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="text-3xl text-slate-900">{perfil.nome}</CardTitle>
                  <CardDescription className="text-lg mt-2">
                    {perfil.curso} • Período {perfil.periodo}
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <h3 className="font-semibold text-slate-900 mb-2">Disciplinas Cursadas</h3>
                  <div className="flex flex-wrap gap-2">
                    {JSON.parse(perfil.disciplinas_cursadas || '[]').map((d: string, i: number) => (
                      <span
                        key={i}
                        className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-medium"
                      >
                        {d.trim()}
                      </span>
                    ))}
                  </div>
                </div>
                <div>
                  <h3 className="font-semibold text-slate-900 mb-2">Áreas de Interesse</h3>
                  <div className="flex flex-wrap gap-2">
                    {JSON.parse(perfil.areas_interesse || '[]').map((a: string, i: number) => (
                      <span
                        key={i}
                        className="px-3 py-1 bg-indigo-100 text-indigo-700 rounded-full text-sm font-medium"
                      >
                        {a.trim()}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Tabs */}
        <Tabs defaultValue="recomendacoes" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="recomendacoes">Recomendações</TabsTrigger>
            <TabsTrigger value="historico">Histórico</TabsTrigger>
            <TabsTrigger value="configuracoes">Configurações</TabsTrigger>
          </TabsList>

          {/* Recomendações Tab */}
          <TabsContent value="recomendacoes" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-blue-600" />
                  Recomendações Personalizadas
                </CardTitle>
                <CardDescription>
                  Baseado em análise híbrida de conteúdo, comportamento colaborativo e modelo de conhecimento
                </CardDescription>
              </CardHeader>
              <CardContent>
                {recomendacaoHibridaQuery.isLoading ? (
                  <div className="text-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                  </div>
                ) : recomendacaoHibridaQuery.data && recomendacaoHibridaQuery.data.length > 0 ? (
                  <div className="grid gap-4">
                    {recomendacaoHibridaQuery.data.map((rec, idx) => (
                      <div
                        key={idx}
                        className="p-4 border border-slate-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition"
                      >
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <h4 className="font-semibold text-slate-900">{rec.titulo}</h4>
                            <p className="text-sm text-slate-600">
                              {rec.tipo} • {rec.area} • {rec.nivel}
                            </p>
                          </div>
                          <div className="text-right">
                            <div className="flex items-center gap-1 text-yellow-500">
                              <Star className="w-4 h-4 fill-current" />
                              <span className="font-semibold">{(rec.score * 5).toFixed(1)}/5</span>
                            </div>
                            <p className="text-xs text-slate-500 mt-1">
                              Conteúdo: {(rec.scoreConteudo * 100).toFixed(0)}%
                            </p>
                            <p className="text-xs text-slate-500">
                              Colab: {(rec.scoreColaborativo * 100).toFixed(0)}%
                            </p>
                            <p className="text-xs text-slate-500">
                              Conhec: {(rec.scoreConhecimento * 100).toFixed(0)}%
                            </p>
                          </div>
                        </div>
                        {rec.descricao && (
                          <p className="text-sm text-slate-600 mb-2 mt-2">{rec.descricao}</p>
                        )}
                        <div className="flex justify-between items-center mt-4 pt-4 border-t border-slate-100">
                          <p className="text-xs text-slate-500">Autor: {rec.autor}</p>
                          <div className="flex items-center gap-1">
                            <span className="text-xs text-slate-500 mr-1">Avaliar:</span>
                            {[1, 2, 3, 4, 5].map((star) => (
                              <button
                                key={star}
                                onClick={() => handleRate(rec.materialId, star)}
                                className="focus:outline-none transition-transform hover:scale-125"
                              >
                                <Star
                                  className="w-5 h-5 text-slate-300 hover:text-yellow-400"
                                />
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-center text-slate-600 py-8">
                    Nenhuma recomendação disponível no momento
                  </p>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Histórico Tab */}
          <TabsContent value="historico" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="w-5 h-5 text-blue-600" />
                  Histórico de Interações
                </CardTitle>
                <CardDescription>Suas últimas atividades e interações com materiais</CardDescription>
              </CardHeader>
              <CardContent>
                {historicoQuery.isLoading ? (
                  <div className="text-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                  </div>
                ) : historicoQuery.data && historicoQuery.data.length > 0 ? (
                  <div className="space-y-3">
                    {historicoQuery.data.map((interacao, idx) => (
                      <div
                        key={idx}
                        className="p-4 border border-slate-200 rounded-lg hover:bg-slate-50 transition"
                      >
                        <div className="flex justify-between items-start">
                          <div>
                            <p className="font-medium text-slate-900">
                              Material #{interacao.id_material}
                            </p>
                            <p className="text-sm text-slate-600 capitalize">
                              {interacao.tipo_interacao}
                            </p>
                          </div>
                          <div className="text-right">
                            {interacao.avaliacao && (
                              <div className="flex items-center gap-1 text-yellow-500 mb-1">
                                <Star className="w-4 h-4 fill-current" />
                                <span className="font-semibold">{interacao.avaliacao}/5</span>
                              </div>
                            )}
                            {interacao.duracao_minutos && (
                              <p className="text-xs text-slate-500">
                                {interacao.duracao_minutos} min
                              </p>
                            )}
                            <p className="text-xs text-slate-500">
                              {new Date(interacao.data).toLocaleDateString('pt-BR')}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-center text-slate-600 py-8">
                    Nenhuma interação registrada
                  </p>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Configurações Tab */}
          <TabsContent value="configuracoes" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Pesos da Recomendação Híbrida</CardTitle>
                <CardDescription>
                  Ajuste o peso de cada modelo para personalizar suas recomendações
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-slate-900 mb-2">
                    Conteúdo: {(weights.conteudo * 100).toFixed(0)}%
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.1"
                    value={weights.conteudo}
                    onChange={(e) =>
                      setWeights({
                        ...weights,
                        conteudo: parseFloat(e.target.value),
                      })
                    }
                    className="w-full"
                  />
                  <p className="text-xs text-slate-600 mt-1">
                    Recomendações baseadas em suas áreas de interesse
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-900 mb-2">
                    Colaborativo: {(weights.colaborativo * 100).toFixed(0)}%
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.1"
                    value={weights.colaborativo}
                    onChange={(e) =>
                      setWeights({
                        ...weights,
                        colaborativo: parseFloat(e.target.value),
                      })
                    }
                    className="w-full"
                  />
                  <p className="text-xs text-slate-600 mt-1">
                    Recomendações de usuários com comportamento similar
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-900 mb-2">
                    Conhecimento: {(weights.conhecimento * 100).toFixed(0)}%
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.1"
                    value={weights.conhecimento}
                    onChange={(e) =>
                      setWeights({
                        ...weights,
                        conhecimento: parseFloat(e.target.value),
                      })
                    }
                    className="w-full"
                  />
                  <p className="text-xs text-slate-600 mt-1">
                    Recomendações baseadas no seu nível e período
                  </p>
                </div>

                <Button 
                  className="w-full"
                  onClick={() => toast.success("Preferências de recomendação salvas com sucesso!")}
                >
                  Salvar Preferências
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
