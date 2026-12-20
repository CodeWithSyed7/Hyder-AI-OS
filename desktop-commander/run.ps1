# Haider Desktop Commander - PowerShell Launcher
Write-Host "=======================================================" -ForegroundColor Cyan
Write-Host "  HAIDER DESKTOP COMMANDER - WINDOWS LOCAL BRIDGE      " -ForegroundColor White
Write-Host "=======================================================" -ForegroundColor Cyan

if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
    Write-Host "[ERROR] Node.js is not installed or not in PATH." -ForegroundColor Red
    Write-Host "Please install Node.js from https://nodejs.org/" -ForegroundColor Yellow
    exit 1
}

if (-not (Test-Path "node_modules")) {
    Write-Host "[SETUP] Installing dependencies..." -ForegroundColor Yellow
    npm install
}

$env:DESKTOP_COMMANDER_PORT = if ($env:DESKTOP_COMMANDER_PORT) { $env:DESKTOP_COMMANDER_PORT } else { "9742" }
if (-not $env:DESKTOP_COMMANDER_TOKEN) { Write-Host "[ERROR] DESKTOP_COMMANDER_TOKEN is not set. Copy .env.example to .env, set a strong random token, and load it into your environment first." -ForegroundColor Red; exit 1 }

Write-Host "[STARTING] Haider Desktop Commander on port $env:DESKTOP_COMMANDER_PORT..." -ForegroundColor Green
node server.js
