import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useQuery } from "@tanstack/react-query";
import { fetchMateriaisPorArea, fetchMateriaisPorNivel, fetchTopMateriais } from "@/lib/api";
import { useState } from "react";
import { Link } from "wouter";
import { BookOpen, Search, Info } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

const AREAS = ["ML", "Programação", "Banco de Dados", "Redes", "Segurança", "IA", "Cloud"];
const TIPOS = ["livro", "artigo", "vídeo"];
const NIVEIS = ["Iniciante", "Intermediário", "Avançado"];

export default function Catalogo() {
  const [selectedArea, setSelectedArea] = useState<string | null>(null);
  const [selectedTipo, setSelectedTipo] = useState<string | null>(null);
  const [selectedNivel, setSelectedNivel] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedMaterial, setSelectedMaterial] = useState<any>(null);

  // Queries
  const materiaisPorAreaQuery = useQuery({
    queryKey: ["materiaisPorArea", selectedArea],
    queryFn: () => selectedArea ? fetchMateriaisPorArea(selectedArea, 50) : null,
    enabled: !!selectedArea,
  });

  const materiaisPorNivelQuery = useQuery({
    queryKey: ["materiaisPorNivel", selectedNivel],
    queryFn: () => selectedNivel ? fetchMateriaisPorNivel(selectedNivel, 50) : null,
    enabled: !!selectedNivel,
  });

  const topMateriaisQuery = useQuery({
    queryKey: ["topMateriais"],
    queryFn: () => fetchTopMateriais(50),
  });

  // Determinar qual query usar
  let materiais = [];
  let isLoading = false;

  if (selectedArea && materiaisPorAreaQuery) {
    materiais = materiaisPorAreaQuery.data || [];
    isLoading = materiaisPorAreaQuery.isLoading;
  } else if (selectedNivel && materiaisPorNivelQuery) {
    materiais = materiaisPorNivelQuery.data || [];
    isLoading = materiaisPorNivelQuery.isLoading;
  } else {
    materiais = topMateriaisQuery.data || [];
    isLoading = topMateriaisQuery.isLoading;
  }

  // Filtrar por tipo e busca
  let filteredMateriais = materiais;
  if (selectedTipo) {
    filteredMateriais = filteredMateriais.filter((m: any) => m.tipo === selectedTipo);
  }
  if (searchQuery) {
    filteredMateriais = filteredMateriais.filter(
      (m: any) =>
        m.titulo.toLowerCase().includes(searchQuery.toLowerCase()) ||
        m.autor?.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }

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
            <Link href="/admin" className="text-slate-600 hover:text-slate-900">Admin</Link>
          </nav>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-4xl font-bold text-slate-900 mb-8">Catálogo de Materiais</h1>

        {/* Barra de Busca */}
        <Card className="mb-8">
          <CardContent className="pt-6">
            <div className="flex gap-2">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-3 w-5 h-5 text-slate-400" />
                <Input
                  placeholder="Buscar por título ou autor..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid lg:grid-cols-4 gap-8">
          {/* Filtros Sidebar */}
          <div className="lg:col-span-1">
            <Card className="sticky top-24">
              <CardHeader>
                <CardTitle>Filtros</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Áreas */}
                <div>
                  <h3 className="font-semibold text-slate-900 mb-3">Áreas</h3>
                  <div className="space-y-2">
                    <button
                      onClick={() => setSelectedArea(null)}
                      className={`block w-full text-left px-3 py-2 rounded-lg transition ${
                        selectedArea === null
                          ? "bg-blue-100 text-blue-700 font-medium"
                          : "hover:bg-slate-100 text-slate-600"
                      }`}
                    >
                      Todas
                    </button>
                    {AREAS.map((area) => (
                      <button
                        key={area}
                        onClick={() => setSelectedArea(area)}
                        className={`block w-full text-left px-3 py-2 rounded-lg transition ${
                          selectedArea === area
                            ? "bg-blue-100 text-blue-700 font-medium"
                            : "hover:bg-slate-100 text-slate-600"
                        }`}
                      >
                        {area}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Tipos */}
                <div>
                  <h3 className="font-semibold text-slate-900 mb-3">Tipo</h3>
                  <div className="space-y-2">
                    <button
                      onClick={() => setSelectedTipo(null)}
                      className={`block w-full text-left px-3 py-2 rounded-lg transition ${
                        selectedTipo === null
                          ? "bg-blue-100 text-blue-700 font-medium"
                          : "hover:bg-slate-100 text-slate-600"
                      }`}
                    >
                      Todos
                    </button>
                    {TIPOS.map((tipo) => (
                      <button
                        key={tipo}
                        onClick={() => setSelectedTipo(tipo)}
                        className={`block w-full text-left px-3 py-2 rounded-lg transition capitalize ${
                          selectedTipo === tipo
                            ? "bg-blue-100 text-blue-700 font-medium"
                            : "hover:bg-slate-100 text-slate-600"
                        }`}
                      >
                        {tipo}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Níveis */}
                <div>
                  <h3 className="font-semibold text-slate-900 mb-3">Nível</h3>
                  <div className="space-y-2">
                    <button
                      onClick={() => setSelectedNivel(null)}
                      className={`block w-full text-left px-3 py-2 rounded-lg transition ${
                        selectedNivel === null
                          ? "bg-blue-100 text-blue-700 font-medium"
                          : "hover:bg-slate-100 text-slate-600"
                      }`}
                    >
                      Todos
                    </button>
                    {NIVEIS.map((nivel) => (
                      <button
                        key={nivel}
                        onClick={() => setSelectedNivel(nivel)}
                        className={`block w-full text-left px-3 py-2 rounded-lg transition ${
                          selectedNivel === nivel
                            ? "bg-blue-100 text-blue-700 font-medium"
                            : "hover:bg-slate-100 text-slate-600"
                        }`}
                      >
                        {nivel}
                      </button>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Grid de Materiais */}
          <div className="lg:col-span-3">
            {isLoading ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                <p className="text-slate-600">Carregando materiais...</p>
              </div>
            ) : filteredMateriais.length > 0 ? (
              <div className="grid md:grid-cols-2 gap-6">
                {filteredMateriais.map((material: any, idx: number) => (
                  <Card key={idx} className="hover:shadow-lg transition">
                    <CardHeader>
                      <div className="flex justify-between items-start gap-2">
                        <div className="flex-1">
                          <CardTitle className="line-clamp-2">{material.titulo}</CardTitle>
                          <CardDescription className="mt-2">
                            {material.autor}
                          </CardDescription>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="flex flex-wrap gap-2">
                        <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs font-medium capitalize">
                          {material.tipo}
                        </span>
                        <span className="px-2 py-1 bg-indigo-100 text-indigo-700 rounded text-xs font-medium">
                          {material.area}
                        </span>
                        <span className="px-2 py-1 bg-purple-100 text-purple-700 rounded text-xs font-medium">
                          {material.nivel}
                        </span>
                      </div>
                      {material.descricao && (
                        <p className="text-sm text-slate-600 line-clamp-3">
                          {material.descricao}
                        </p>
                      )}
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button 
                            className="w-full" 
                            variant="outline"
                            onClick={() => setSelectedMaterial(material)}
                          >
                            <Info className="w-4 h-4 mr-2" />
                            Ver Detalhes
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="sm:max-w-[500px]">
                          <DialogHeader>
                            <DialogTitle className="text-2xl">{selectedMaterial?.titulo}</DialogTitle>
                            <DialogDescription className="text-lg">
                              {selectedMaterial?.autor}
                            </DialogDescription>
                          </DialogHeader>
                          <div className="space-y-6 py-4">
                            <div className="flex flex-wrap gap-2">
                              <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-medium capitalize">
                                {selectedMaterial?.tipo}
                              </span>
                              <span className="px-3 py-1 bg-indigo-100 text-indigo-700 rounded-full text-sm font-medium">
                                {selectedMaterial?.area}
                              </span>
                              <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm font-medium">
                                {selectedMaterial?.nivel}
                              </span>
                            </div>
                            <div className="space-y-2">
                              <h4 className="font-semibold text-slate-900">Descrição</h4>
                              <p className="text-slate-600 leading-relaxed">
                                {selectedMaterial?.descricao || "Sem descrição disponível."}
                              </p>
                            </div>
                            <div className="pt-4 border-t border-slate-100 flex justify-end">
                              <Button variant="default">Acessar Material</Button>
                            </div>
                          </div>
                        </DialogContent>
                      </Dialog>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <p className="text-slate-600 mb-4">Nenhum material encontrado</p>
                <Button
                  variant="outline"
                  onClick={() => {
                    setSelectedArea(null);
                    setSelectedTipo(null);
                    setSelectedNivel(null);
                    setSearchQuery("");
                  }}
                >
                  Limpar Filtros
                </Button>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
