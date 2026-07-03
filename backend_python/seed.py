import sys
import csv
import sqlite3

sys.stdout.reconfigure(encoding='utf-8', errors='replace')

DB_PATH = "sqlite.db"
conn = sqlite3.connect(DB_PATH)
c = conn.cursor()

# Helper to count rows
def count(table):
    c.execute(f"SELECT COUNT(*) FROM {table}")
    return c.fetchone()[0]

# === ALUNOS ===
c.execute("DELETE FROM alunos")
with open("banco de dados/alunos_20260511_020501.csv", encoding="utf-8", errors="replace") as f:
    reader = csv.DictReader(f)
    rows = [(r["id"], r["nome"], r["curso"], r["periodo"], r["disciplinas_cursadas"], r["areas_interesse"], r["createdAt"]) for r in reader]

c.executemany(
    "INSERT OR IGNORE INTO alunos (id, nome, curso, periodo, disciplinas_cursadas, areas_interesse, createdAt) VALUES (?,?,?,?,?,?,?)",
    rows
)
print(f"Alunos inseridos: {count('alunos')}")

# === MATERIAIS ===
c.execute("DELETE FROM materiais")
with open("banco de dados/materiais_20260511_020526.csv", encoding="utf-8", errors="replace") as f:
    reader = csv.DictReader(f)
    rows = [(r["id"], r["titulo"], r["tipo"], r["area"], r["nivel"], r.get("descricao",""), r.get("autor",""), r["createdAt"]) for r in reader]

c.executemany(
    "INSERT OR IGNORE INTO materiais (id, titulo, tipo, area, nivel, descricao, autor, createdAt) VALUES (?,?,?,?,?,?,?,?)",
    rows
)
print(f"Materiais inseridos: {count('materiais')}")

# === INTERACOES ===
c.execute("DELETE FROM interacoes")
with open("banco de dados/interacoes_20260511_020520.csv", encoding="utf-8", errors="replace") as f:
    reader = csv.DictReader(f)
    rows = [
        (
            r["id"], r["id_aluno"], r["id_material"], r["tipo_interacao"],
            r["avaliacao"] if r["avaliacao"] else None,
            r["duracao_minutos"] if r["duracao_minutos"] else None,
            r["data"], r["createdAt"]
        )
        for r in reader
    ]

c.executemany(
    "INSERT OR IGNORE INTO interacoes (id, id_aluno, id_material, tipo_interacao, avaliacao, duracao_minutos, data, createdAt) VALUES (?,?,?,?,?,?,?,?)",
    rows
)
print(f"Interacoes inseridas: {count('interacoes')}")

# === METRICAS ===
c.execute("DELETE FROM metricas")
with open("banco de dados/metricas_20260511_020532.csv", encoding="utf-8", errors="replace") as f:
    reader = csv.DictReader(f)
    for r in reader:
        c.execute(
            "INSERT OR IGNORE INTO metricas (modelo, precisao, recall, f1_score, data_calculo) VALUES (?,?,?,?,?)",
            (r.get("modelo",""), r.get("precisao","{}"), r.get("recall","{}"), r.get("f1_score","{}"), r.get("data_calculo",""))
        )
print(f"Metricas inseridas: {count('metricas')}")

conn.commit()
conn.close()
print("Banco populado com sucesso!")
