# MCP E-Commerce Demo - Setup Script
# Run with: .\setup.ps1

Write-Host ""
Write-Host "============================================================" -ForegroundColor Cyan
Write-Host "  MCP E-Commerce Demo - Setup Script" -ForegroundColor Cyan
Write-Host "============================================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "  This script will:" -ForegroundColor Gray
Write-Host "  1. Check/Install Node.js" -ForegroundColor Gray
Write-Host "  2. Check/Install Ollama" -ForegroundColor Gray
Write-Host "  3. Pull required LLM model (llama3.2:3b)" -ForegroundColor Gray
Write-Host "  4. Install npm dependencies" -ForegroundColor Gray
Write-Host ""

$ErrorActionPreference = "Stop"

# Step 1: Check Node.js
Write-Host "[1/5] Checking Node.js..." -ForegroundColor Yellow

try {
    $nodeVersion = node --version 2>$null
    if ($nodeVersion) {
        Write-Host "      OK - Node.js $nodeVersion" -ForegroundColor Green
        
        $versionNum = [int]($nodeVersion -replace 'v(\d+)\..*', '$1')
        if ($versionNum -lt 18) {
            Write-Host "      WARN - Node.js 18+ recommended" -ForegroundColor Yellow
        }
    }
}
catch {
    Write-Host "      FAIL - Node.js not installed" -ForegroundColor Red
    Write-Host "      Install from: https://nodejs.org/" -ForegroundColor Yellow
    exit 1
}

# Step 2: Check Ollama
Write-Host "[2/5] Checking Ollama..." -ForegroundColor Yellow

$ollamaInstalled = $false
try {
    $ollamaVersion = ollama --version 2>$null
    if ($ollamaVersion) {
        Write-Host "      OK - Ollama installed" -ForegroundColor Green
        $ollamaInstalled = $true
    }
}
catch {
    $ollamaInstalled = $false
}

if (-not $ollamaInstalled) {
    Write-Host "      Downloading Ollama..." -ForegroundColor Yellow
    
    $installerUrl = "https://ollama.com/download/OllamaSetup.exe"
    $installerPath = "$env:TEMP\OllamaSetup.exe"
    
    try {
        Invoke-WebRequest -Uri $installerUrl -OutFile $installerPath -UseBasicParsing
        Write-Host "      Running installer - complete the wizard" -ForegroundColor Yellow
        Start-Process -FilePath $installerPath -Wait
        Remove-Item $installerPath -Force -ErrorAction SilentlyContinue
        Write-Host "      OK - Restart script after installation" -ForegroundColor Green
        exit 0
    }
    catch {
        Write-Host "      FAIL - Install manually from https://ollama.com/download" -ForegroundColor Red
        exit 1
    }
}

# Step 3: Check Ollama service
Write-Host "[3/5] Checking Ollama service..." -ForegroundColor Yellow

try {
    $response = Invoke-RestMethod -Uri "http://localhost:11434/api/tags" -Method Get -TimeoutSec 5 -ErrorAction Stop
    Write-Host "      OK - Service running" -ForegroundColor Green
}
catch {
    Write-Host "      Starting Ollama service..." -ForegroundColor Yellow
    Start-Process "ollama" -ArgumentList "serve" -WindowStyle Hidden
    Start-Sleep -Seconds 3
    
    try {
        $response = Invoke-RestMethod -Uri "http://localhost:11434/api/tags" -Method Get -TimeoutSec 5 -ErrorAction Stop
        Write-Host "      OK - Service started" -ForegroundColor Green
    }
    catch {
        Write-Host "      WARN - Run 'ollama serve' manually" -ForegroundColor Yellow
    }
}

# Step 4: Pull LLM model
Write-Host "[4/5] Pulling llama3.2:3b model..." -ForegroundColor Yellow

try {
    $models = ollama list 2>$null
    if ($models -match "llama3.2:3b") {
        Write-Host "      OK - Model already installed" -ForegroundColor Green
    }
    else {
        Write-Host "      Downloading (~2GB)..." -ForegroundColor Gray
        ollama pull llama3.2:3b
        Write-Host "      OK - Model installed" -ForegroundColor Green
    }
}
catch {
    Write-Host "      FAIL - Run manually: ollama pull llama3.2:3b" -ForegroundColor Red
}

# Step 5: Install npm deps
Write-Host "[5/5] Installing npm dependencies..." -ForegroundColor Yellow

$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path

Set-Location "$scriptDir\products-api"
npm install --silent 2>$null
Write-Host "      products-api - done" -ForegroundColor Gray

Set-Location "$scriptDir\mcp-server"
npm install --silent 2>$null
Write-Host "      mcp-server - done" -ForegroundColor Gray

Set-Location "$scriptDir\chatbot"
npm install --silent 2>$null
Write-Host "      chatbot - done" -ForegroundColor Gray

Set-Location $scriptDir

Write-Host ""
Write-Host "============================================================" -ForegroundColor Green
Write-Host "  Setup Complete" -ForegroundColor Green
Write-Host "============================================================" -ForegroundColor Green
Write-Host ""
Write-Host "  To run the demo:" -ForegroundColor Cyan
Write-Host "  .\run.ps1" -ForegroundColor White
Write-Host ""
Write-Host "  Or manually:" -ForegroundColor Gray
Write-Host "  Terminal 1: cd products-api && npm start" -ForegroundColor Gray
Write-Host "  Terminal 2: cd chatbot && npm start" -ForegroundColor Gray
Write-Host ""
