# Script PowerShell para executar o projeto Wrasse no Windows
# Uso: .\dev.ps1

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  WRASSE - Dashboard Operacional" -ForegroundColor Cyan
Write-Host "  Iniciando servidor de desenvolvimento" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Verificar se pnpm está instalado
$pnpmPath = Get-Command pnpm -ErrorAction SilentlyContinue
if (-not $pnpmPath) {
    Write-Host "[ERRO] pnpm nao encontrado!" -ForegroundColor Red
    Write-Host ""
    Write-Host "Instale pnpm com:" -ForegroundColor Yellow
    Write-Host "  npm install -g pnpm" -ForegroundColor Yellow
    Write-Host ""
    Read-Host "Pressione ENTER para sair"
    exit 1
}

# Verificar se node_modules existe
if (-not (Test-Path "node_modules")) {
    Write-Host "[INFO] Instalando dependencias..." -ForegroundColor Yellow
    & pnpm install
    if ($LASTEXITCODE -ne 0) {
        Write-Host "[ERRO] Falha ao instalar dependencias" -ForegroundColor Red
        Read-Host "Pressione ENTER para sair"
        exit 1
    }
}

# Definir variáveis de ambiente
$env:NODE_ENV = "development"

# Exibir informações
Write-Host "[INFO] Ambiente: $($env:NODE_ENV)" -ForegroundColor Green
Write-Host "[INFO] Iniciando servidor..." -ForegroundColor Green
Write-Host ""
Write-Host "Acesse: http://localhost:3000" -ForegroundColor Cyan
Write-Host ""

# Executar servidor
& pnpm dev

# Se chegou aqui, o servidor foi interrompido
Write-Host ""
Write-Host "[INFO] Servidor interrompido" -ForegroundColor Yellow
Read-Host "Pressione ENTER para sair"
