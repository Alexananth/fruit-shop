@echo off
title Fruit Shop - First Time Setup
color 0B
echo.
echo  ==========================================
echo   🍎  FRUIT SHOP - First Time Setup
echo  ==========================================
echo.
echo  This will install all required packages.
echo  Make sure you have Node.js installed.
echo  Download from: https://nodejs.org
echo.
pause

echo.
echo  [1/2] Installing backend packages...
cd /d "%~dp0backend"
call npm install
if %errorlevel% neq 0 (
    echo  ERROR: Backend install failed. Is Node.js installed?
    pause
    exit
)
echo  Backend done!

echo.
echo  [2/2] Installing frontend packages...
cd /d "%~dp0frontend"
call npm install
if %errorlevel% neq 0 (
    echo  ERROR: Frontend install failed.
    pause
    exit
)
echo  Frontend done!

echo.
echo  ==========================================
echo   Installation complete!
echo.
echo   NEXT STEP: Edit backend\.env file and
echo   set your PostgreSQL DATABASE_URL
echo.
echo   Then double-click START.bat to run!
echo  ==========================================
echo.
pause
