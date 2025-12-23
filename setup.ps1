# ============================================================
# MCP E-Commerce Demo - Complete Setup Script
# ============================================================
# This script installs all dependencies and sets up the demo
# Run with: .\setup.ps1
# ============================================================

Write-Host ""
Write-Host "╔══════════════════════════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║                                                              ║" -ForegroundColor Cyan
Write-Host "║   🛒 MCP E-Commerce Demo - Setup Script                      ║" -ForegroundColor Cyan
Write-Host "║                                                              ║" -ForegroundColor Cyan
Write-Host "║   This script will:                                          ║" -ForegroundColor Cyan
Write-Host "║   1. Check/Install Node.js                                   ║" -ForegroundColor Cyan
Write-Host "║   2. Check/Install Ollama                                    ║" -ForegroundColor Cyan
Write-Host "║   3. Pull required LLM model (llama3.2:3b)                   ║" -ForegroundColor Cyan
Write-Host "║   4. Install npm dependencies for all projects               ║" -ForegroundColor Cyan
Write-Host "║                                                              ║" -ForegroundColor Cyan
Write-Host "╚══════════════════════════════════════════════════════════════╝" -ForegroundColor Cyan
Write-Host ""

$ErrorActionPreference = "Stop"

# ============================================================
# Step 1: Check Node.js
# ============================================================
Write-Host "📦 Step 1: Checking Node.js..." -ForegroundColor Yellow

try {
    $nodeVersion = node --version 2>$null
    if ($nodeVersion) {
        Write-Host "   ✅ Node.js is installed: $nodeVersion" -ForegroundColor Green
        
        # Check if version is 18+
        $versionNum = [int]($nodeVersion -replace 'v(\d+)\..*', '$1')
        if ($versionNum -lt 18) {
            Write-Host "   ⚠️  Node.js version 18+ is recommended. Current: $nodeVersion" -ForegroundColor Yellow
            Write-Host "   Please upgrade Node.js from: https://nodejs.org/" -ForegroundColor Yellow
        }
    }
} catch {
    Write-Host "   ❌ Node.js is not installed!" -ForegroundColor Red
    Write-Host ""
    Write-Host "   Please install Node.js v18+ from:" -ForegroundColor Yellow
    Write-Host "   https://nodejs.org/en/download/" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "   After installing, restart this script." -ForegroundColor Yellow
    exit 1
}

# ============================================================
# Step 2: Check/Install Ollama
# ============================================================
Write-Host ""
Write-Host "🤖 Step 2: Checking Ollama..." -ForegroundColor Yellow

$ollamaInstalled = $false
try {
    $ollamaVersion = ollama --version 2>$null
    if ($ollamaVersion) {
        Write-Host "   ✅ Ollama is installed" -ForegroundColor Green
        $ollamaInstalled = $true
    }
} catch {
    $ollamaInstalled = $false
}

if (-not $ollamaInstalled) {
    Write-Host "   ⬇️  Ollama not found. Installing..." -ForegroundColor Yellow
    
    # Download Ollama installer
    $installerUrl = "https://ollama.com/download/OllamaSetup.exe"
    $installerPath = "$env:TEMP\OllamaSetup.exe"
    
    try {
        Write-Host "   Downloading Ollama installer..." -ForegroundColor Gray
        Invoke-WebRequest -Uri $installerUrl -OutFile $installerPath -UseBasicParsing
        
        Write-Host "   Running Ollama installer..." -ForegroundColor Gray
        Write-Host ""
        Write-Host "   ⚠️  IMPORTANT: Complete the Ollama installation wizard" -ForegroundColor Yellow
        Write-Host "   After installation, restart this script." -ForegroundColor Yellow
        Write-Host ""
        
        Start-Process -FilePath $installerPath -Wait
        
        # Clean up
        Remove-Item $installerPath -Force -ErrorAction SilentlyContinue
        
        Write-Host "   ✅ Ollama installer completed" -ForegroundColor Green
        Write-Host "   Please restart this script after Ollama is running." -ForegroundColor Yellow
        exit 0
    } catch {
        Write-Host "   ❌ Failed to download Ollama installer" -ForegroundColor Red
        Write-Host "   Please install manually from: https://ollama.com/download" -ForegroundColor Yellow
        exit 1
    }
}

# ============================================================
# Step 3: Check if Ollama is running
# ============================================================
Write-Host ""
Write-Host "🔄 Step 3: Checking if Ollama service is running..." -ForegroundColor Yellow

try {
    $response = Invoke-RestMethod -Uri "http://localhost:11434/api/tags" -Method Get -TimeoutSec 5 -ErrorAction Stop
    Write-Host "   ✅ Ollama service is running" -ForegroundColor Green
} catch {
    Write-Host "   ⚠️  Ollama service is not running. Starting..." -ForegroundColor Yellow
    
    # Try to start Ollama
    Start-Process "ollama" -ArgumentList "serve" -WindowStyle Hidden
    Start-Sleep -Seconds 3
    
    try {
        $response = Invoke-RestMethod -Uri "http://localhost:11434/api/tags" -Method Get -TimeoutSec 5 -ErrorAction Stop
        Write-Host "   ✅ Ollama service started" -ForegroundColor Green
    } catch {
        Write-Host "   ⚠️  Could not start Ollama automatically." -ForegroundColor Yellow
        Write-Host "   Please run 'ollama serve' in a separate terminal" -ForegroundColor Yellow
    }
}

# ============================================================
# Step 4: Pull LLM Model
# ============================================================
Write-Host ""
Write-Host "🧠 Step 4: Pulling LLM model (llama3.2:3b)..." -ForegroundColor Yellow
Write-Host "   This model supports tool calling and is ~2GB" -ForegroundColor Gray

try {
    # Check if model already exists
    $models = ollama list 2>$null
    if ($models -match "llama3.2:3b") {
        Write-Host "   ✅ Model llama3.2:3b is already installed" -ForegroundColor Green
    } else {
        Write-Host "   ⬇️  Downloading llama3.2:3b (this may take a few minutes)..." -ForegroundColor Yellow
        ollama pull llama3.2:3b
        Write-Host "   ✅ Model llama3.2:3b installed successfully" -ForegroundColor Green
    }
} catch {
    Write-Host "   ❌ Failed to pull model. Please run manually: ollama pull llama3.2:3b" -ForegroundColor Red
}

# ============================================================
# Step 5: Install npm dependencies
# ============================================================
Write-Host ""
Write-Host "📚 Step 5: Installing npm dependencies..." -ForegroundColor Yellow

$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path

# Products API
Write-Host "   Installing products-api dependencies..." -ForegroundColor Gray
Set-Location "$scriptDir\products-api"
npm install --silent 2>$null
Write-Host "   ✅ products-api dependencies installed" -ForegroundColor Green

# MCP Server
Write-Host "   Installing mcp-server dependencies..." -ForegroundColor Gray
Set-Location "$scriptDir\mcp-server"
npm install --silent 2>$null
Write-Host "   ✅ mcp-server dependencies installed" -ForegroundColor Green

# Chatbot
Write-Host "   Installing chatbot dependencies..." -ForegroundColor Gray
Set-Location "$scriptDir\chatbot"
npm install --silent 2>$null
Write-Host "   ✅ chatbot dependencies installed" -ForegroundColor Green

# Return to root
Set-Location $scriptDir

# ============================================================
# Setup Complete!
# ============================================================
Write-Host ""
Write-Host "╔══════════════════════════════════════════════════════════════╗" -ForegroundColor Green
Write-Host "║                                                              ║" -ForegroundColor Green
Write-Host "║   ✅ SETUP COMPLETE!                                         ║" -ForegroundColor Green
Write-Host "║                                                              ║" -ForegroundColor Green
Write-Host "╚══════════════════════════════════════════════════════════════╝" -ForegroundColor Green
Write-Host ""
Write-Host "🚀 To run the demo, open TWO terminals:" -ForegroundColor Cyan
Write-Host ""
Write-Host "   Terminal 1 - Start Products API:" -ForegroundColor Yellow
Write-Host "   cd products-api" -ForegroundColor White
Write-Host "   npm start" -ForegroundColor White
Write-Host ""
Write-Host "   Terminal 2 - Start Chatbot:" -ForegroundColor Yellow
Write-Host "   cd chatbot" -ForegroundColor White
Write-Host "   npm start" -ForegroundColor White
Write-Host ""
Write-Host "📖 Then ask questions like:" -ForegroundColor Cyan
Write-Host "   • 'What categories do you have?'" -ForegroundColor Gray
Write-Host "   • 'Show me phones under 70000'" -ForegroundColor Gray
Write-Host "   • 'Tell me about product ID 5'" -ForegroundColor Gray
Write-Host ""
