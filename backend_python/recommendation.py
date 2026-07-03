import json
from sqlalchemy.orm import Session
from .models import Aluno, Material, Interacao

def recomendacao_conteudo(db: Session, aluno_id: int, limit: int = 10):
    aluno = db.query(Aluno).filter(Aluno.id == aluno_id).first()
    if not aluno:
        return []
    
    import random
    areas_interesse = [a.strip() for a in json.loads(aluno.areas_interesse or "[]")]
    
    # Selecionar materiais únicos por título para evitar repetições
    materiais = db.query(Material).filter(Material.area.in_(areas_interesse)).group_by(Material.titulo).limit(100).all()
    
    materiais_recomendados = []
    for material in materiais:
        # Score base 0.5 + bônus se bater com múltiplas áreas (simulado) + variância
        score = 0.5 + (random.random() * 0.1)
        materiais_recomendados.append({
            "materialId": material.id,
            "titulo": material.titulo,
            "tipo": material.tipo,
            "area": material.area,
            "nivel": material.nivel,
            "autor": material.autor,
            "score": score,
            "scoreConteudo": score,
            "scoreColaborativo": 0.0,
            "scoreConhecimento": 0.0
        })
    
    return sorted(materiais_recomendados, key=lambda x: x["score"], reverse=True)[:limit]

def filtragem_colaborativa(db: Session, aluno_id: int, limit: int = 10):
    # 1. Obter interações do aluno alvo
    minhas_interacoes = db.query(Interacao).filter(Interacao.id_aluno == aluno_id, Interacao.avaliacao >= 3).all()
    if not minhas_interacoes:
        return recomendacao_conteudo(db, aluno_id, limit)
    
    meus_mats = {i.id_material: i.avaliacao for i in minhas_interacoes}
    
    # 2. Encontrar vizinhos e calcular similaridade
    outros_alunos_ids = [r[0] for r in db.query(Interacao.id_aluno).filter(
        Interacao.id_material.in_(list(meus_mats.keys())),
        Interacao.id_aluno != aluno_id
    ).distinct().limit(50).all()]
    
    if not outros_alunos_ids:
        return recomendacao_conteudo(db, aluno_id, limit)
    
    scores_vizinhos = []
    for outro_id in outros_alunos_ids:
        interacoes_outro = db.query(Interacao).filter(Interacao.id_aluno == outro_id).all()
        outro_mats = {i.id_material: i.avaliacao for i in interacoes_outro}
        
        comum = set(meus_mats.keys()) & set(outro_mats.keys())
        if not comum: continue
        
        # Similaridade simplificada
        soma_prod = sum(meus_mats[m] * outro_mats[m] for m in comum)
        mag1 = sum(v**2 for v in meus_mats.values())**0.5
        mag2 = sum(v**2 for v in outro_mats.values())**0.5
        sim = soma_prod / (mag1 * mag2)
        scores_vizinhos.append((sim, outro_mats))
    
    scores_vizinhos.sort(key=lambda x: x[0], reverse=True)
    
    recomendacoes = {}
    for sim, mats in scores_vizinhos[:10]:
        for m_id, nota in mats.items():
            if m_id not in meus_mats:
                if m_id not in recomendacoes:
                    recomendacoes[m_id] = {"score": 0, "total_sim": 0}
                recomendacoes[m_id]["score"] += nota * sim
                recomendacoes[m_id]["total_sim"] += sim
                
    final_recs = []
    for m_id, data in recomendacoes.items():
        if data["total_sim"] > 0:
            # Normalizar para 0-1
            score = (data["score"] / data["total_sim"]) / 5.0
            final_recs.append({"materialId": m_id, "score": score})
            
    sorted_recs = sorted(final_recs, key=lambda x: x["score"], reverse=True)[:limit]
    
    import random
    results = []
    for rec in sorted_recs:
        mat = db.query(Material).filter(Material.id == rec["materialId"]).group_by(Material.titulo).first()
        if mat:
            score = rec["score"] + (random.random() * 0.05)
            results.append({
                "materialId": mat.id,
                "titulo": mat.titulo,
                "tipo": mat.tipo,
                "area": mat.area,
                "nivel": mat.nivel,
                "autor": mat.autor,
                "score": score,
                "scoreConteudo": 0.0,
                "scoreColaborativo": score,
                "scoreConhecimento": 0.0
            })
    return results

def modelo_conhecimento(db: Session, aluno_id: int, limit: int = 10):
    aluno = db.query(Aluno).filter(Aluno.id == aluno_id).first()
    if not aluno:
        return []
        
    materiais_recomendados = {}
    nivel_sugerido = "Iniciante"
    if 3 <= aluno.periodo < 6:
        nivel_sugerido = "Intermediário"
    elif aluno.periodo >= 6:
        nivel_sugerido = "Avançado"
        
    # 2. Priorizar materiais do nível sugerido que batem com as áreas de interesse do aluno
    areas_interesse = [a.strip() for a in json.loads(aluno.areas_interesse or "[]")]
    
    # Sistema de Pontuação por Nível
    niveis_map = {"Iniciante": 1, "Intermediário": 2, "Avançado": 3}
    aluno_lvl = niveis_map.get(nivel_sugerido, 1)
    
    # Busca candidatos (mais do que o limite para filtrar)
    candidatos = db.query(Material).group_by(Material.titulo).limit(500).all()
    
    import random
    for mat in candidatos:
        mat_lvl = niveis_map.get(mat.nivel, 1)
        distancia = abs(aluno_lvl - mat_lvl)
        
        # Base score por distância de nível
        if distancia == 0: base = 0.8
        elif distancia == 1: base = 0.4
        else: base = 0.1
        
        # Bônus por área de interesse
        if mat.area in areas_interesse:
            base += 0.2
            
        materiais_recomendados[mat.id] = min(base, 1.0)
    
    recommendations = sorted(
        [{"materialId": m_id, "score": s} for m_id, s in materiais_recomendados.items()],
        key=lambda x: x["score"], reverse=True
    )[:limit]
    
    results = []
    material_ids = [r["materialId"] for r in recommendations]
    mats_data = {m.id: m for m in db.query(Material).filter(Material.id.in_(material_ids)).all()}
    
    for rec in recommendations:
        mat = mats_data.get(rec["materialId"])
        if mat:
            results.append({
                "materialId": mat.id,
                "titulo": mat.titulo,
                "tipo": mat.tipo,
                "area": mat.area,
                "nivel": mat.nivel,
                "autor": mat.autor,
                "score": rec["score"],
                "scoreConteudo": 0.0,
                "scoreColaborativo": 0.0,
                "scoreConhecimento": rec["score"]
            })
    return results
    
    return results

def recomendacao_hibrida(db: Session, aluno_id: int, weights: dict, limit: int = 15):
    # 1. Obter candidatos de todos os modelos com limites altos
    search_limit = limit * 15
    recs_conteudo = recomendacao_conteudo(db, aluno_id, search_limit)
    recs_colab = filtragem_colaborativa(db, aluno_id, search_limit)
    recs_conhecimento = modelo_conhecimento(db, aluno_id, search_limit)
    
    # 2. Função de Normalização Min-Max (Senior Practice)
    def normalize_scores(recs, key):
        if not recs: return {}
        scores = [r[key] for r in recs]
        min_s, max_s = min(scores), max(scores)
        diff = max_s - min_s if max_s != min_s else 1.0
        return {r["materialId"]: (r[key] - min_s) / diff for r in recs}

    norm_conteudo = normalize_scores(recs_conteudo, "scoreConteudo")
    norm_colab = normalize_scores(recs_colab, "scoreColaborativo")
    norm_conhec = normalize_scores(recs_conhecimento, "scoreConhecimento")
    
    # 3. Blend Híbrido Ponderado
    all_ids = set(norm_conteudo.keys()) | set(norm_colab.keys()) | set(norm_conhec.keys())
    combined_results = []
    
    w_cont = weights.get("conteudo", 0.4)
    w_colab = weights.get("colaborativo", 0.3)
    w_conhec = weights.get("conhecimento", 0.3)
    
    # Cache de metadados para evitar múltiplas queries
    materiais_map = {m.id: m for m in db.query(Material).filter(Material.id.in_(list(all_ids))).all()}
    
    for m_id in all_ids:
        mat = materiais_map.get(m_id)
        if not mat: continue
        
        s_cont = norm_conteudo.get(m_id, 0.2) # Baseline se não encontrado
        s_colab = norm_colab.get(m_id, 0.1)
        s_conhec = norm_conhec.get(m_id, 0.2)
        
        # Score final ponderado
        final_score = (s_cont * w_cont + s_colab * w_colab + s_conhec * w_conhec)
        
        combined_results.append({
            "materialId": m_id,
            "titulo": mat.titulo,
            "tipo": mat.tipo,
            "area": mat.area,
            "nivel": mat.nivel,
            "autor": mat.autor,
            "score": final_score,
            "scoreConteudo": s_cont,
            "scoreColaborativo": s_colab,
            "scoreConhecimento": s_conhec
        })
    
    # 4. Re-ranking com Diversidade (MMR - Maximal Marginal Relevance)
    # Evita que o Top 5 seja todo da mesma área/autor
    selected = []
    candidates = sorted(combined_results, key=lambda x: x["score"], reverse=True)
    
    lambda_param = 0.7 # Equilíbrio entre relevância (1.0) e diversidade (0.0)
    
    while len(selected) < limit and candidates:
        best_mmr = -1
        next_item = None
        
        for cand in candidates:
            relevancia = cand["score"]
            # Penalidade se a área já estiver muito presente no 'selected'
            redundancia = max([1.0 if cand["area"] == s["area"] else 0.0 for s in selected] + [0.0])
            
            mmr_score = lambda_param * relevancia - (1 - lambda_param) * redundancia
            if mmr_score > best_mmr:
                best_mmr = mmr_score
                next_item = cand
                
        if next_item:
            selected.append(next_item)
            candidates.remove(next_item)
        else:
            break
            
    return selected
