from pydantic import BaseModel
from typing import Optional, List

class RecommendationScore(BaseModel):
    materialId: int
    titulo: str
    tipo: str
    area: str
    nivel: str
    autor: Optional[str] = None
    descricao: Optional[str] = None
    score: float
    scoreConteudo: float
    scoreColaborativo: float
    scoreConhecimento: float

class HybridWeights(BaseModel):
    conteudo: float = 0.4
    colaborativo: float = 0.3
    conhecimento: float = 0.3
    
class AlunoResponse(BaseModel):
    id: int
    nome: str
    curso: str
    periodo: int
    disciplinas_cursadas: Optional[str] = None
    areas_interesse: Optional[str] = None

class MaterialResponse(BaseModel):
    id: int
    titulo: str
    tipo: str
    area: str
    nivel: str
    descricao: Optional[str] = None
    autor: Optional[str] = None

class InteractionCreate(BaseModel):
    id_aluno: int
    id_material: int
    tipo_interacao: str
    avaliacao: Optional[int] = None
    duracao_minutos: Optional[int] = None
