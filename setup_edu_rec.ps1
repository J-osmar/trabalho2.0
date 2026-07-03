# Script de Inicialização EduRec
# Este script instala todas as dependências e inicia os servidores.

Write-Host "--- Iniciando Setup EduRec ---" -ForegroundColor Cyan

# 1. Instalar dependências do Python
Write-Host "[1/3] Instalando dependências Python..." -ForegroundColor Yellow
pip install -r backend_python/requirements.txt

# 2. Instalar dependências do Node.js
Write-Host "[2/3] Instalando dependências Node.js (isso pode demorar)..." -ForegroundColor Yellow
npm install

# 3. Iniciar Servidores em novas janelas
Write-Host "[3/3] Iniciando servidores em background..." -ForegroundColor Yellow

# Servidor Python (FastAPI)
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd backend_python; uvicorn main:app --reload --port 8000" -WindowStyle Normal
Write-Host "-> Backend Python rodando na porta 8000" -ForegroundColor Green

# Servidor Express (API Core)
Start-Process powershell -ArgumentList "-NoExit", "-Command", "npm run dev:api" -WindowStyle Normal
Write-Host "-> Servidor de Autenticação rodando na porta 3000" -ForegroundColor Green

# Servidor Vite (Frontend)
Start-Process powershell -ArgumentList "-NoExit", "-Command", "npm run dev:vite" -WindowStyle Normal
Write-Host "-> Frontend Vite rodando na porta 5173" -ForegroundColor Green

Write-Host "`n--- TUDO PRONTO! ---" -ForegroundColor Cyan
Write-Host "Acesse o sistema em: http://localhost:5173" -ForegroundColor White
Write-Host "Acesse o Painel Admin em: http://localhost:5173/admin" -ForegroundColor White
