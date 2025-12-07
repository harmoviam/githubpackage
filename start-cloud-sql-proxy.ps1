# Script to start Cloud SQL Proxy for local pgAdmin connection
# Usage: .\start-cloud-sql-proxy.ps1

$env:PATH += ";C:\Program Files (x86)\Google\Cloud SDK\google-cloud-sdk\bin"

Write-Host "=== Starting Cloud SQL Proxy ===" -ForegroundColor Cyan

# Get connection name
$connName = gcloud sql instances describe harmoviajobs-db --format="value(connectionName)"
Write-Host "Connection: $connName" -ForegroundColor White

# Proxy path
$proxyPath = "$env:USERPROFILE\cloud-sql-proxy.exe"

if (-not (Test-Path $proxyPath)) {
    Write-Host "❌ Cloud SQL Proxy not found. Downloading..." -ForegroundColor Yellow
    $proxyUrl = "https://dl.google.com/cloudsql/cloud_sql_proxy_x64.exe"
    $downloadPath = "$env:USERPROFILE\cloud-sql-proxy.exe"
    
    try {
        Write-Host "Downloading from: $proxyUrl" -ForegroundColor Cyan
        Invoke-WebRequest -Uri $proxyUrl -OutFile $downloadPath -UseBasicParsing
        Write-Host "✅ Download complete!" -ForegroundColor Green
    } catch {
        Write-Host "❌ Download failed: $_" -ForegroundColor Red
        Write-Host "`nPlease download manually from:" -ForegroundColor Yellow
        Write-Host "https://dl.google.com/cloudsql/cloud_sql_proxy_x64.exe" -ForegroundColor Cyan
        Write-Host "`nSave as: $downloadPath" -ForegroundColor White
        exit 1
    }
}

# Check if port 5432 is in use
$port5432 = netstat -ano | Select-String ":5432.*LISTENING"
if ($port5432) {
    Write-Host "⚠️  Port 5432 is already in use (likely local PostgreSQL)" -ForegroundColor Yellow
    Write-Host "Using port 5433 instead..." -ForegroundColor Yellow
    $port = 5433
} else {
    $port = 5432
}

Write-Host "`nStarting proxy on port $port..." -ForegroundColor Yellow
Write-Host "You can now connect pgAdmin to: localhost:$port" -ForegroundColor Green
Write-Host "`nPress Ctrl+C to stop the proxy" -ForegroundColor Gray
Write-Host "`n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Gray

# Start proxy with proper syntax
# Use --instances flag for Cloud SQL Proxy v1
& $proxyPath --instances=$connName --port=$port

