import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { BookOpen, Users, BarChart3, Zap } from "lucide-react";
import { Link } from "wouter";

const goToLogin = () => { window.location.href = "/api/oauth/dev-login"; };

export default function Home() {
  const { user, isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Header */}
      <header className="border-b border-slate-700 bg-slate-900/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <BookOpen className="w-8 h-8 text-blue-500" />
            <span className="text-2xl font-bold text-white">EduRec</span>
          </div>
          <nav className="flex items-center gap-6">
            {isAuthenticated ? (
              <>
                <Link href="/dashboard">
                  <a className="text-slate-300 hover:text-white transition">Dashboard</a>
                </Link>
                <Link href="/catalogo">
                  <a className="text-slate-300 hover:text-white transition">Catálogo</a>
                </Link>
                {user?.role === 'admin' && (
                  <Link href="/admin">
                    <a className="text-slate-300 hover:text-white transition">Admin</a>
                  </Link>
                )}
                <span className="text-slate-400">{user?.name}</span>
              </>
            ) : (
              <Button onClick={goToLogin}>
                Entrar
              </Button>
            )}
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div>
            <h1 className="text-5xl md:text-6xl font-bold text-white mb-6 leading-tight">
              Recomendações Inteligentes de Materiais Didáticos
            </h1>
            <p className="text-xl text-slate-300 mb-8">
              Um sistema híbrido que combina análise de conteúdo, comportamento colaborativo e modelo de conhecimento para sugerir os melhores materiais para sua aprendizagem.
            </p>
            <div className="flex gap-4">
              {isAuthenticated ? (
                <>
                  <Button asChild size="lg" className="bg-blue-600 hover:bg-blue-700">
                    <Link href="/dashboard">
                      <a>Ir para Dashboard</a>
                    </Link>
                  </Button>
                  <Button asChild variant="outline" size="lg" className="border-slate-600 text-white hover:bg-slate-800">
                    <Link href="/catalogo">
                      <a>Explorar Catálogo</a>
                    </Link>
                  </Button>
                </>
              ) : (
                <Button size="lg" className="bg-blue-600 hover:bg-blue-700" onClick={goToLogin}>
                  Começar Agora
                </Button>
              )}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Card className="bg-slate-800 border-slate-700 hover:border-blue-500 transition">
              <CardHeader>
                <Zap className="w-8 h-8 text-yellow-500 mb-2" />
                <CardTitle className="text-white">Recomendação por Conteúdo</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-slate-300">Baseada em suas áreas de interesse</p>
              </CardContent>
            </Card>
            <Card className="bg-slate-800 border-slate-700 hover:border-blue-500 transition">
              <CardHeader>
                <Users className="w-8 h-8 text-green-500 mb-2" />
                <CardTitle className="text-white">Filtragem Colaborativa</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-slate-300">Comportamento de usuários similares</p>
              </CardContent>
            </Card>
            <Card className="bg-slate-800 border-slate-700 hover:border-blue-500 transition">
              <CardHeader>
                <BookOpen className="w-8 h-8 text-purple-500 mb-2" />
                <CardTitle className="text-white">Modelo de Conhecimento</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-slate-300">Progressão baseada em período</p>
              </CardContent>
            </Card>
            <Card className="bg-slate-800 border-slate-700 hover:border-blue-500 transition">
              <CardHeader>
                <BarChart3 className="w-8 h-8 text-red-500 mb-2" />
                <CardTitle className="text-white">Sistema Híbrido</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-slate-300">Combina 3 modelos com pesos</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="bg-slate-800/50 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-4xl font-bold text-white mb-12 text-center">Funcionalidades</h2>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                title: "Dashboard Personalizado",
                description: "Visualize seu perfil, histórico de interações e recomendações personalizadas em tempo real.",
              },
              {
                title: "Catálogo Completo",
                description: "Explore 10 mil materiais didáticos com filtros por área, tipo e nível de dificuldade.",
              },
              {
                title: "Painel Administrativo",
                description: "Métricas offline (Precisão, Recall, F1), busca de alunos e análise de engajamento.",
              },
              {
                title: "Recomendações Híbridas",
                description: "Combina 3 modelos de recomendação com pesos ajustáveis para máxima relevância.",
              },
              {
                title: "Análise de Comportamento",
                description: "Entenda padrões de aprendizagem através de interações e avaliações de materiais.",
              },
              {
                title: "Escalabilidade",
                description: "Suporta 10 milhões de interações com índices otimizados para performance.",
              },
            ].map((feature, idx) => (
              <Card key={idx} className="bg-slate-700 border-slate-600 hover:border-blue-500 transition">
                <CardHeader>
                  <CardTitle className="text-white">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-slate-300">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-700 bg-slate-900 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-slate-400">
          <p>&copy; 2026 EduRec - Sistema de Recomendação Híbrido para Educação</p>
        </div>
      </footer>
    </div>
  );
}
