# MCP E-Commerce Demo - Run Script
# Run with: .\run.ps1

Write-Host ""
Write-Host "Starting MCP E-Commerce Demo..." -ForegroundColor Cyan
Write-Host ""

$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path

# Check Ollama
Write-Host "Checking Ollama..." -ForegroundColor Yellow
try {
    $response = Invoke-RestMethod -Uri "http://localhost:11434/api/tags" -Method Get -TimeoutSec 3 -ErrorAction Stop
    Write-Host "  OK" -ForegroundColor Green
}
catch {
    Write-Host "  Starting Ollama..." -ForegroundColor Yellow
    Start-Process "ollama" -ArgumentList "serve" -WindowStyle Hidden
    Start-Sleep -Seconds 2
}

# Start Products API
Write-Host "Starting Products API..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$scriptDir\products-api'; Write-Host 'Products API' -ForegroundColor Cyan; npm start"

Start-Sleep -Seconds 3

# Start Chatbot
Write-Host "Starting Chatbot..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$scriptDir\chatbot'; Write-Host 'Chatbot' -ForegroundColor Cyan; npm start"

Write-Host ""
Write-Host "============================================================" -ForegroundColor Green
Write-Host "  Services Starting" -ForegroundColor Green
Write-Host "  - Products API on port 3001" -ForegroundColor Gray
Write-Host "  - Chatbot (interactive)" -ForegroundColor Gray
Write-Host "============================================================" -ForegroundColor Green
Write-Host ""
