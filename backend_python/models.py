from sqlalchemy import Column, Integer, String
from sqlalchemy.orm import declarative_base

Base = declarative_base()

class Aluno(Base):
    __tablename__ = "alunos"
    id = Column(Integer, primary_key=True, index=True)
    nome = Column(String, nullable=False)
    curso = Column(String, nullable=False)
    periodo = Column(Integer, nullable=False)
    disciplinas_cursadas = Column(String) # JSON string
    areas_interesse = Column(String)      # JSON string

class Material(Base):
    __tablename__ = "materiais"
    id = Column(Integer, primary_key=True, index=True)
    titulo = Column(String, nullable=False)
    tipo = Column(String, nullable=False)
    area = Column(String, nullable=False)
    nivel = Column(String, nullable=False)
    descricao = Column(String)
    autor = Column(String)

class Interacao(Base):
    __tablename__ = "interacoes"
    id = Column(Integer, primary_key=True, index=True)
    id_aluno = Column(Integer, nullable=False)
    id_material = Column(Integer, nullable=False)
    tipo_interacao = Column(String, nullable=False)
    avaliacao = Column(Integer)
    duracao_minutos = Column(Integer)

class Metrica(Base):
    __tablename__ = "metricas"
    id = Column(Integer, primary_key=True, index=True)
    modelo = Column(String, nullable=False)
    precisao = Column(String)
    recall = Column(String)
    f1_score = Column(String)
