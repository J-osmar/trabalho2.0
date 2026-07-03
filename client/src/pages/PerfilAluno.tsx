import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useQuery } from "@tanstack/react-query";
import { fetchAlunoPerfil, fetchAlunoHistorico, fetchRecomendacaoHibrida } from "@/lib/api";
import { useRoute } from "wouter";
import { Link } from "wouter";
import { BookOpen, ArrowLeft } from "lucide-react";

export default function PerfilAluno() {
  const [match, params] = useRoute("/aluno/:id");

  if (!match || !params?.id) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-slate-600">Aluno não encontrado</p>
        </div>
      </div>
    );
  }

  const alunoId = parseInt(params.id);

  // Queries
  const perfilQuery = useQuery({
    queryKey: ["perfil", alunoId],
    queryFn: () => fetchAlunoPerfil(alunoId),
  });

  const historicoQuery = useQuery({
    queryKey: ["historico", alunoId],
    queryFn: () => fetchAlunoHistorico(alunoId, 100),
  });

  const recomendacoesQuery = useQuery({
    queryKey: ["recomendacoes", alunoId],
    queryFn: () => fetchRecomendacaoHibrida(alunoId, 15),
  });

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

  if (!perfilQuery.data) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-slate-600 mb-4">Aluno não encontrado</p>
          <Link href="/dashboard">
            <a>
              <Button>Voltar</Button>
            </a>
          </Link>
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
          <Link href="/">
            <a className="flex items-center gap-2 hover:opacity-80">
              <BookOpen className="w-8 h-8 text-blue-600" />
              <span className="text-2xl font-bold text-slate-900">EduRec</span>
            </a>
          </Link>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Link href="/dashboard">
          <a className="flex items-center gap-2 text-blue-600 hover:text-blue-700 mb-6">
            <ArrowLeft className="w-4 h-4" />
            Voltar
          </a>
        </Link>

        {/* Perfil Card */}
        <Card className="mb-8 bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
          <CardHeader>
            <CardTitle className="text-3xl text-slate-900">{perfil.nome}</CardTitle>
            <CardDescription className="text-lg mt-2">
              {perfil.curso} • Período {perfil.periodo}
            </CardDescription>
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

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Recomendações */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Recomendações Personalizadas</CardTitle>
                <CardDescription>
                  Baseado em análise híbrida de conteúdo, comportamento e conhecimento
                </CardDescription>
              </CardHeader>
              <CardContent>
                {recomendacoesQuery.isLoading ? (
                  <div className="text-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                  </div>
                ) : recomendacoesQuery.data && recomendacoesQuery.data.length > 0 ? (
                  <div className="space-y-4">
                    {recomendacoesQuery.data.map((rec, idx) => (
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
                            <p className="text-2xl font-bold text-blue-600">
                              {(rec.score * 100).toFixed(0)}%
                            </p>
                            <p className="text-xs text-slate-500">Score</p>
                          </div>
                        </div>
                        <p className="text-xs text-slate-600 mb-2">Autor: {rec.autor}</p>
                        <div className="flex gap-4 text-xs text-slate-600">
                          <span>Conteúdo: {(rec.scoreConteudo * 100).toFixed(0)}%</span>
                          <span>Colab: {(rec.scoreColaborativo * 100).toFixed(0)}%</span>
                          <span>Conhec: {(rec.scoreConhecimento * 100).toFixed(0)}%</span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-center text-slate-600 py-8">
                    Nenhuma recomendação disponível
                  </p>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Histórico */}
          <div>
            <Card>
              <CardHeader>
                <CardTitle>Histórico Recente</CardTitle>
                <CardDescription>Últimas interações</CardDescription>
              </CardHeader>
              <CardContent>
                {historicoQuery.isLoading ? (
                  <div className="text-center py-8">
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600 mx-auto"></div>
                  </div>
                ) : historicoQuery.data && historicoQuery.data.length > 0 ? (
                  <div className="space-y-2">
                    {historicoQuery.data.slice(0, 10).map((interacao, idx) => (
                      <div key={idx} className="p-2 border border-slate-200 rounded text-xs">
                        <p className="font-medium text-slate-900 capitalize">
                          {interacao.tipo_interacao}
                        </p>
                        {interacao.avaliacao && (
                          <p className="text-yellow-600">⭐ {interacao.avaliacao}/5</p>
                        )}
                        <p className="text-slate-500">
                          {new Date(interacao.data).toLocaleDateString('pt-BR')}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-center text-slate-600 py-4">Sem histórico</p>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
