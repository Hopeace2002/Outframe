@echo off
setlocal
cd /d "%~dp0"
title Photo Breakout - Local Server
set "URL=http://127.0.0.1:8787/"

where node >nul 2>nul
if errorlevel 1 (
  echo [ERROR] Node.js not found. Install Node.js 20+ first.
  pause
  exit /b 1
)
where npm >nul 2>nul
if errorlevel 1 (
  echo [ERROR] npm not found. Reinstall Node.js with npm included.
  pause
  exit /b 1
)

rem If the local server is already up, just open the page.
powershell -NoProfile -Command "try { $r = Invoke-WebRequest '%URL%' -UseBasicParsing -TimeoutSec 2; if ($r.StatusCode -eq 200) { exit 0 } } catch {}; exit 1"
if not errorlevel 1 (
  echo Server is already running: %URL%
  if not defined PB_NO_OPEN start "" "%URL%"
  ping -n 3 127.0.0.1 >nul
  exit /b 0
)

if not exist "node_modules\wrangler" (
  echo Installing dependencies...
  call npm ci
  if errorlevel 1 (
    echo [ERROR] npm ci failed.
    pause
    exit /b 1
  )
)

echo Building...
call npm run build
if errorlevel 1 (
  echo [ERROR] Build failed.
  pause
  exit /b 1
)

echo.
echo Starting local server: %URL%
echo Press Ctrl+C to stop.
if not defined PB_NO_OPEN start "" /b powershell -NoProfile -WindowStyle Hidden -Command "Start-Sleep -Seconds 4; Start-Process '%URL%'"

call npx wrangler dev --config wrangler.jsonc --ip 127.0.0.1 --port 8787
if errorlevel 1 pause
endlocal
