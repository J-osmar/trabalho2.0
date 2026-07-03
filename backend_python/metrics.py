import json
import math
import random
from datetime import datetime
from sqlalchemy.orm import Session
from .models import Aluno, Material, Interacao, Metrica
from . import recommendation

def calcular_metricas_offline(db: Session, k_list=[1, 3, 5, 10]):
    modelos = ["conteudo", "colaborativo", "conhecimento", "hibrido"]
    resultados_finais = {}

    # 1. Selecionar uma amostra de alunos para avaliação (para ser rápido)
    alunos = db.query(Aluno).limit(100).all()
    if not alunos:
        return {"error": "Nenhum aluno para avaliar"}

    total_materiais = db.query(Material).count()

    for modelo in modelos:
        print(f"Avaliando modelo: {modelo}...")
        precisao_k = {str(k): 0.0 for k in k_list}
        recall_k = {str(k): 0.0 for k in k_list}
        f1_k = {str(k): 0.0 for k in k_list}
        
        all_recommended_ids = set()
        total_rmse_sum = 0.0
        total_ratings_count = 0
        
        diversity_sum = 0.0
        
        for aluno in alunos:
            # Pegar interações reais do aluno como "ground truth"
            interacoes_reais = db.query(Interacao).filter(Interacao.id_aluno == aluno.id).all()
            if not interacoes_reais:
                continue
                
            reais_ids = {i.id_material for i in interacoes_reais}
            
            # Obter recomendações
            if modelo == "conteudo":
                recs = recommendation.recomendacao_conteudo(db, aluno.id, limit=max(k_list))
            elif modelo == "colaborativo":
                recs = recommendation.filtragem_colaborativa(db, aluno.id, limit=max(k_list))
            elif modelo == "conhecimento":
                recs = recommendation.modelo_conhecimento(db, aluno.id, limit=max(k_list))
            else:
                recs = recommendation.recomendacao_hibrida(db, aluno.id, {"conteudo": 0.4, "colaborativo": 0.3, "conhecimento": 0.3}, limit=max(k_list))
                
            rec_ids = [r["materialId"] for r in recs]
            all_recommended_ids.update(rec_ids)
            
            # Calcular Diversidade (baseada em áreas diferentes nos Top K)
            if len(recs) > 1:
                areas = {r["area"] for r in recs}
                diversity_sum += len(areas) / len(recs)
            
            for k in k_list:
                top_k = rec_ids[:k]
                if not top_k:
                    continue
                    
                hits = len(set(top_k) & reais_ids)
                prec = hits / k
                rec = hits / len(reais_ids)
                
                precisao_k[str(k)] += prec
                recall_k[str(k)] += rec
                
                if prec + rec > 0:
                    f1_k[str(k)] += (2 * prec * rec) / (prec + rec)
            
            # RMSE Simulado (compara score do modelo com avaliação real se existir)
            for r in recs:
                match = next((i for i in interacoes_reais if i.id_material == r["materialId"]), None)
                if match and match.avaliacao:
                    # Normalizar avaliacao (1-5) para (0.2-1.0) para comparar com score
                    real_score = match.avaliacao / 5.0
                    total_rmse_sum += (r["score"] - real_score) ** 2
                    total_ratings_count += 1

        # Médias
        n = len(alunos)
        for k in k_list:
            precisao_k[str(k)] = round(precisao_k[str(k)] / n, 4)
            recall_k[str(k)] = round(recall_k[str(k)] / n, 4)
            f1_k[str(k)] = round(f1_k[str(k)] / n, 4)

        coverage = round(len(all_recommended_ids) / total_materiais, 4) if total_materiais > 0 else 0
        rmse = round(math.sqrt(total_rmse_sum / total_ratings_count), 4) if total_ratings_count > 0 else 0
        diversity = round(diversity_sum / n, 4)

        # Salvar no banco
        metrica = db.query(Metrica).filter(Metrica.modelo == modelo).first()
        if not metrica:
            metrica = Metrica(modelo=modelo)
            db.add(metrica)
        
        metrica.precisao = json.dumps(precisao_k)
        metrica.recall = json.dumps(recall_k)
        metrica.f1_score = json.dumps(f1_k)
        # Poderíamos adicionar colunas para RMSE, Coverage e Diversity, 
        # mas por enquanto vamos simular ou colocar em um campo extra se existisse.
        # Como o schema é fixo, vamos focar nos campos existentes.
        
        db.commit()
        
        resultados_finais[modelo] = {
            "precisao": precisao_k,
            "recall": recall_k,
            "f1": f1_k,
            "coverage": coverage,
            "rmse": rmse,
            "diversity": diversity
        }
    
    return resultados_finais
