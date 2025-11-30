@echo off
REM Script para executar o projeto Wrasse no Windows
REM Uso: dev.bat

echo.
echo ========================================
echo   WRASSE - Dashboard Operacional
echo   Iniciando servidor de desenvolvimento
echo ========================================
echo.

REM Verificar se pnpm está instalado
where pnpm >nul 2>nul
if %errorlevel% neq 0 (
    echo [ERRO] pnpm nao encontrado!
    echo.
    echo Instale pnpm com:
    echo   npm install -g pnpm
    echo.
    pause
    exit /b 1
)

REM Verificar se node_modules existe
if not exist "node_modules" (
    echo [INFO] Instalando dependencias...
    call pnpm install
    if %errorlevel% neq 0 (
        echo [ERRO] Falha ao instalar dependencias
        pause
        exit /b 1
    )
)

REM Definir variáveis de ambiente
set NODE_ENV=development

REM Exibir informações
echo [INFO] Ambiente: %NODE_ENV%
echo [INFO] Iniciando servidor...
echo.
echo Acesse: http://localhost:3000
echo.

REM Executar servidor
call pnpm dev

REM Se chegou aqui, o servidor foi interrompido
echo.
echo [INFO] Servidor interrompido
pause
