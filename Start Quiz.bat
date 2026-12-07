@echo off
title Table Topic Time
cd /d "%~dp0"

echo.
echo  ===  Table Topic Time  ===
echo.

where node >nul 2>nul
if errorlevel 1 (
  echo  Node.js is not installed on this computer.
  echo  Your browser will open the Node.js website. Download the "LTS" version,
  echo  install it with the default options, then double-click this file again.
  start "" "https://nodejs.org"
  pause
  exit /b
)

node -e "const [a,b]=process.versions.node.split('.').map(Number);process.exit(a>=23||(a===22&&b>=12)||(a===20&&b>=19)?0:1)"
if errorlevel 1 (
  echo  Your Node.js is too old. Please install the latest "LTS" version from nodejs.org,
  echo  then double-click this file again.
  start "" "https://nodejs.org"
  pause
  exit /b
)

if not exist "node_modules" (
  echo  First-time setup. This takes a minute or two and needs internet...
  call npm install
  if errorlevel 1 (
    echo.
    echo  Setup failed. Check your internet connection and try again.
    pause
    exit /b
  )
)

echo.
echo  Starting the app. Your browser will open in admin mode.
echo  KEEP THIS WINDOW OPEN while you use the app. Close it to stop.
echo.
call npm run dev -- --open "/?admin=true"
pause
