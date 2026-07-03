from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

class InteractionCreate(BaseModel):
    id_aluno: int
    id_material: int
    tipo_interacao: str
    avaliacao: Optional[int] = None
    duracao_minutos: Optional[int] = None

@app.post("/api/interacoes")
def salvar_interacao(interaction: InteractionCreate, db: Session = Depends(get_db)):
    try:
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
