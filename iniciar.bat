@echo off
title Panaderia Medio Oriente - Servidor
cd /d "%~dp0"

echo.
echo ========================================
echo   Panaderia Medio Oriente - Servidor
echo ========================================

if not exist node_modules (
    echo.
    echo  Instalando dependencias por primera vez...
    call npm install
    echo.
)

echo.
echo   Menu:   http://localhost:3000/menu.html
echo   Admin:  http://localhost:3000/admin.html
echo.
echo   Presiona Ctrl+C para detener el servidor
echo ========================================
echo.

node server.js
pause
