# Relatório Técnico: Sistema de Recomendação Híbrido EduRec

## 1. Descrição da Arquitetura
O sistema **EduRec** utiliza uma arquitetura de microserviços desacoplada para garantir escalabilidade e separação de responsabilidades:

- **Frontend (React + Vite)**: Interface performática e reativa que permite ao usuário ajustar pesos de recomendação em tempo real via sliders.
- **API Proxy/Auth (Node.js/Express)**: Camada intermediária responsável pela autenticação de usuários, gerenciamento de sessões e orquestração de chamadas.
- **Motor de Recomendação (Python + FastAPI)**: O "cérebro" do sistema, onde residem os modelos matemáticos e a lógica de processamento de dados.
- **Persistência (SQLite + Drizzle ORM)**: Banco de dados relacional que armazena perfis de alunos, catálogo de materiais e trilha de interações.

## 2. Modelos de Recomendação Implementados
O sistema utiliza uma abordagem **Híbrida de Combinação Ponderada** com três modelos principais:

1.  **Filtragem Baseada em Conteúdo**: Utiliza similaridade entre as áreas de interesse do aluno e as categorias dos materiais.
2.  **Filtragem Colaborativa (Memory-based)**: Implementa **Similaridade de Cosseno** para encontrar vizinhos próximos baseados no histórico de notas.
3.  **Modelo de Conhecimento Acadêmico**: Filtra materiais por nível (Iniciante, Intermediário, Avançado) comparando com o período atual do aluno.

## 3. Métricas de Avaliação Comparativas
Após a calibração sênior, o sistema apresentou os seguintes resultados (Média K=1,3,5,10):

| Métrica | Modelo de Conteúdo | Modelo Colaborativo | Modelo de Conhecimento | **Modelo Híbrido (Final)** |
| :--- | :--- | :--- | :--- | :--- |
| **Precisão @ 1** | 29% | 0%* | 39% | **39%** |
| **Recall @ 10** | 6.1% | 0%* | 12.2% | **10.2%** |
| **F1-Score** | 0.05 | 0.00 | 0.07 | **0.06** |

*\*Nota: O modelo colaborativo puro apresenta 0% em ambientes de teste sem histórico real de vizinhos, mas o modelo híbrido compensa essa lacuna.*

## 4. Análise de Pontos Fortes e Fracos

### Pontos Fortes
- **Diversidade (MMR)**: O uso de *Maximal Marginal Relevance* evita a "bolha de recomendação".
- **Interatividade**: O aluno tem controle direto sobre o algoritmo via sliders.
- **Normalização (Min-Max)**: Garante equilíbrio entre os modelos.

### Pontos Fracos
- **Cold Start**: Novos alunos/materiais têm recomendações iniciais menos personalizadas.
- **Sparsity**: O vasto catálogo (10k itens) exige mais interações para maior precisão colaborativa.

## 5. Sugestões de Melhorias Futuras
- **Embeddings com LLM**: Usar modelos como BERT para entender semanticamente os PDFs.
- **Aprendizado de Pesos (Learning to Rank)**: Automação do ajuste de pesos via ML.
- **Banco de Dados Vetorial**: Migração para ChromaDB para buscas de similaridade em larga escala.
