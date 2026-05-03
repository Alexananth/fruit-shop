@echo off
title Fruit Shop Manager
color 0A
echo.
echo  ==========================================
echo   🍎  FRUIT SHOP MANAGER - Starting...
echo  ==========================================
echo.

:: Install packages if missing
if not exist "backend\node_modules" (
    echo  Installing backend packages... (first time only)
    cd /d "%~dp0backend"
    call npm install
    cd /d "%~dp0"
    echo  Done!
    echo.
)

if not exist "frontend\node_modules" (
    echo  Installing frontend packages... (first time only)
    cd /d "%~dp0frontend"
    call npm install
    cd /d "%~dp0"
    echo  Done!
    echo.
)

echo  Starting Backend...
start "Fruit Shop - Backend" cmd /k "cd /d "%~dp0backend" && node server.js"

echo  Waiting for backend...
timeout /t 3 /nobreak >nul

echo  Starting Frontend...
start "Fruit Shop - Frontend" cmd /k "cd /d "%~dp0frontend" && node_modules\.bin\vite.cmd"

echo  Opening browser...
timeout /t 5 /nobreak >nul
start http://localhost:5173

echo.
echo  ==========================================
echo   App is running at: http://localhost:5173
echo   Close this window to stop all servers.
echo  ==========================================
echo.
pause

taskkill /FI "WINDOWTITLE eq Fruit Shop - Backend" /T /F >nul 2>&1
taskkill /FI "WINDOWTITLE eq Fruit Shop - Frontend" /T /F >nul 2>&1
echo  Servers stopped.
