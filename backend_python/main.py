from fastapi import FastAPI, Depends, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import List, Optional

from .database import get_db, engine
from .models import Base, Aluno, Material, Interacao, Metrica
from .schemas import RecommendationScore, HybridWeights, AlunoResponse, MaterialResponse, InteractionCreate
from . import recommendation
from . import metrics

# Base.metadata.create_all(bind=engine) # We are using the existing sqlite.db, so no need to create tables.

app = FastAPI(title="Sistema de Recomendação Híbrido API", version="1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, this should be restricted
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/api/alunos", response_model=List[AlunoResponse])
def listar_alunos(limit: int = 20, db: Session = Depends(get_db)):
    return db.query(Aluno).limit(limit).all()

@app.get("/api/alunos/{aluno_id}", response_model=AlunoResponse)
def obter_aluno(aluno_id: int, db: Session = Depends(get_db)):
    aluno = db.query(Aluno).filter(Aluno.id == aluno_id).first()
    if not aluno:
        raise HTTPException(status_code=404, detail="Aluno não encontrado")
    return aluno

@app.get("/api/alunos/{aluno_id}/historico")
def historico_aluno(aluno_id: int, limit: int = 100, db: Session = Depends(get_db)):
    return db.query(Interacao).filter(Interacao.id_aluno == aluno_id).limit(limit).all()

@app.get("/api/alunos/buscar/")
def buscar_alunos(query: str, limit: int = 20, db: Session = Depends(get_db)):
    return db.query(Aluno).filter(Aluno.nome.like(f"%{query}%")).limit(limit).all()

@app.get("/api/materiais", response_model=List[MaterialResponse])
def listar_materiais(limit: int = 20, db: Session = Depends(get_db)):
    return db.query(Material).limit(limit).all()

@app.get("/api/materiais/top")
def top_materiais(limit: int = 20, db: Session = Depends(get_db)):
    # Simples para demonstração
    return db.query(Material).limit(limit).all()

@app.get("/api/materiais/area/{area}")
def materiais_por_area(area: str, limit: int = 50, db: Session = Depends(get_db)):
    return db.query(Material).filter(Material.area == area).limit(limit).all()

@app.get("/api/materiais/nivel/{nivel}")
def materiais_por_nivel(nivel: str, limit: int = 50, db: Session = Depends(get_db)):
    return db.query(Material).filter(Material.nivel == nivel).limit(limit).all()

@app.get("/api/metricas/{modelo}")
def obter_metricas(modelo: str, db: Session = Depends(get_db)):
    metrica = db.query(Metrica).filter(Metrica.modelo == modelo).first()
    if not metrica:
        return {"modelo": modelo, "precisao": "{}", "recall": "{}", "f1_score": "{}"}
    return metrica

@app.post("/api/metricas/calcular")
def calcular_metricas(db: Session = Depends(get_db)):
    try:
        return metrics.calcular_metricas_offline(db)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/interacoes")
def salvar_interacao(interaction: InteractionCreate, db: Session = Depends(get_db)):
    try:
        from datetime import datetime
        new_interaction = Interacao(
            id_aluno=interaction.id_aluno,
            id_material=interaction.id_material,
            tipo_interacao=interaction.tipo_interacao,
            avaliacao=interaction.avaliacao,
            duracao_minutos=interaction.duracao_minutos,
            data=datetime.now().isoformat()
        )
        db.add(new_interaction)
        db.commit()
        db.refresh(new_interaction)
        return {"status": "success", "id": new_interaction.id}
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/recomendacao/conteudo/{aluno_id}", response_model=List[RecommendationScore])
def recomendar_conteudo(aluno_id: int, limit: int = 10, db: Session = Depends(get_db)):
    return recommendation.recomendacao_conteudo(db, aluno_id, limit)

@app.get("/api/recomendacao/colaborativa/{aluno_id}", response_model=List[RecommendationScore])
def recomendar_colaborativa(aluno_id: int, limit: int = 10, db: Session = Depends(get_db)):
    return recommendation.filtragem_colaborativa(db, aluno_id, limit)

@app.get("/api/recomendacao/conhecimento/{aluno_id}", response_model=List[RecommendationScore])
def recomendar_conhecimento(aluno_id: int, limit: int = 10, db: Session = Depends(get_db)):
    return recommendation.modelo_conhecimento(db, aluno_id, limit)

@app.post("/api/recomendacao/hibrida/{aluno_id}", response_model=List[RecommendationScore])
def recomendar_hibrida(aluno_id: int, weights: HybridWeights, limit: int = 15, db: Session = Depends(get_db)):
    w = {
        "conteudo": weights.conteudo,
        "colaborativo": weights.colaborativo,
        "conhecimento": weights.conhecimento
    }
    return recommendation.recomendacao_hibrida(db, aluno_id, w, limit)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("backend_python.main:app", host="0.0.0.0", port=8000, reload=True)
