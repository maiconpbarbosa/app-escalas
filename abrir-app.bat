@echo off
REM Abre o App para Escalas no navegador do notebook.
REM Mantenha esta janela aberta enquanto estiver testando.
cd /d "%~dp0"
start "" http://localhost:8080
node servidor.js
pause
