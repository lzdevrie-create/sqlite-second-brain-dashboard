@echo off
REM SQLite Dashboard Quick Start for Windows

echo.
echo 🚀 SQLite Second Brain Dashboard Setup
echo ========================================

REM Check if Node.js is installed
where node >nul 2>nul
if %errorlevel% neq 0 (
  echo ❌ Node.js not found. Please install from https://nodejs.org/
  pause
  exit /b 1
)

for /f "tokens=*" %%i in ('node --version') do set NODE_VERSION=%%i
echo ✅ Node.js found: %NODE_VERSION%

REM Check if npm is installed
where npm >nul 2>nul
if %errorlevel% neq 0 (
  echo ❌ npm not found.
  pause
  exit /b 1
)

for /f "tokens=*" %%i in ('npm --version') do set NPM_VERSION=%%i
echo ✅ npm found: %NPM_VERSION%

REM Install dependencies
echo.
echo 📦 Installing dependencies...
call npm install

if %errorlevel% neq 0 (
  echo ❌ Failed to install dependencies
  pause
  exit /b 1
)

echo ✅ Dependencies installed

REM Check if database path was provided
if "%1"=="" (
  echo.
  echo ❌ Database file path required
  echo.
  echo Usage: start.bat "C:\path\to\database.db"
  echo.
  echo Example:
  echo   start.bat "C:\Users\YourName\Documents\my-data.db"
  echo.
  pause
  exit /b 1
)

REM Verify database file exists
if not exist "%1" (
  echo ❌ Database file not found: %1
  pause
  exit /b 1
)

echo ✅ Database found: %1
echo.
echo 🎯 Starting dashboard...
echo 📍 Open your browser to: http://localhost:3000
echo.
echo Press Ctrl+C to stop
echo.

REM Run the app
node sqlite-dashboard-app.js "%1"
