@echo off
title Fruit Shop - Database Setup
color 0B
echo.
echo  ==========================================
echo   🍎  FRUIT SHOP - Database Setup
echo  ==========================================
echo.
echo  This will create the local PostgreSQL database.
echo.
echo  REQUIREMENT: PostgreSQL must be installed.
echo  Download: https://www.postgresql.org/download/
echo.
echo  ----------------------------------------
echo  If you want a FREE CLOUD database instead
echo  (no PostgreSQL install needed), go to:
echo    https://neon.tech  (sign up free)
echo  Then copy the connection string into:
echo    backend\.env  as DATABASE_URL=...
echo  ----------------------------------------
echo.

set /p PGPASSWORD="Enter your PostgreSQL password (default is 'postgres'): "
if "%PGPASSWORD%"=="" set PGPASSWORD=postgres

echo.
echo  Creating database 'fruitshop'...
"C:\Program Files\PostgreSQL\17\bin\psql.exe" -U postgres -c "CREATE DATABASE fruitshop;" 2>nul
if %errorlevel% neq 0 (
  "C:\Program Files\PostgreSQL\16\bin\psql.exe" -U postgres -c "CREATE DATABASE fruitshop;" 2>nul
)
if %errorlevel% neq 0 (
  "C:\Program Files\PostgreSQL\15\bin\psql.exe" -U postgres -c "CREATE DATABASE fruitshop;" 2>nul
)

echo.
echo  Updating backend\.env with your password...
(
  echo DATABASE_URL=postgresql://postgres:%PGPASSWORD%@localhost:5432/fruitshop
  echo NODE_ENV=development
  echo PORT=5000
) > "%~dp0backend\.env"

echo.
echo  ==========================================
echo   Done! Database setup complete.
echo   Now run START.bat to launch the app.
echo  ==========================================
echo.
pause
