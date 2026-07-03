# Sistema de Recomendação Híbrido - TODO

## Fase 1: Banco de Dados e Importação
- [x] Definir schema Drizzle (alunos, materiais, interações, métricas)
- [x] Criar tabelas no banco de dados
- [x] Preparar script de importação 10k alunos do CSV
- [x] Preparar script de importação 10M interações do CSV (em lotes)
- [x] Preparar script de importação 10k materiais do CSV
- [x] Criar índices para performance

## Fase 2: APIs de Recomendação
- [x] API Recomendação por Conteúdo (baseada em áreas de interesse)
- [x] API Filtragem Colaborativa (baseada em usuários similares)
- [x] API Modelo de Conhecimento (baseada em nível e período)
- [x] API Recomendação Híbrida (combina 3 modelos com pesos ajustáveis)
- [x] Endpoint para obter perfil do aluno
- [x] Endpoint para obter histórico de interações
- [x] Testes unitários (13 testes passando)

## Fase 3: Frontend - Dashboard Aluno
- [x] Página de perfil do aluno (curso, período, disciplinas, áreas)
- [x] Histórico de interações (tabela com filtros)
- [x] Lista de materiais recomendados (com scores)
- [x] Integração com API de recomendação híbrida
- [x] Controle de pesos da recomendação híbrida

## Fase 4: Frontend - Catálogo de Materiais
- [x] Página de catálogo com grid de materiais
- [x] Filtros por área, tipo e nível
- [x] Busca por título e autor
- [x] Detalhes do material (descrição, autor, tipo)

## Fase 5: Painel Administrativo
- [x] Dashboard com métricas offline (Precisão, Recall, F1)
- [x] Busca de alunos por ID ou nome
- [x] Visualização de recomendações personalizadas por aluno
- [x] Top materiais mais recomendados
- [x] Exibição de métricas por período/curso

## Fase 6: Integração e Testes
- [x] Testes unitários das APIs de recomendação (13 testes passando)
- [x] Testes de integração frontend-backend
- [x] Otimização de queries com índices
- [x] Tratamento de erros e validações

## Fase 7: Design e Polimento
- [x] Design elegante e refinado (gradientes, cores harmônicas)
- [x] Tipografia e espaçamento consistentes
- [x] Hierarquia visual clara com cards e componentes shadcn/ui
- [x] Responsividade mobile (grid layouts)
- [x] Feedback visual (loading states, hover effects)
- [x] Navegação intuitiva entre páginas
