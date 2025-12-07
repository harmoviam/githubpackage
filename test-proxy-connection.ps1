# Diagnostic script to test Cloud SQL Proxy connection
Write-Host "=== Cloud SQL Proxy Connection Diagnostics ===" -ForegroundColor Cyan
Write-Host ""

$env:PATH += ";C:\Program Files (x86)\Google\Cloud SDK\google-cloud-sdk\bin"

# Get connection name
$connName = gcloud sql instances describe harmoviajobs-db --format="value(connectionName)" 2>&1
Write-Host "Connection Name: $connName" -ForegroundColor White
Write-Host ""

# Check if proxy is running
Write-Host "1. Checking if port 5433 is listening..." -ForegroundColor Yellow
$port5433 = netstat -ano | Select-String ":5433.*LISTENING"
if ($port5433) {
    Write-Host "   ✅ Port 5433 is LISTENING" -ForegroundColor Green
} else {
    Write-Host "   ❌ Port 5433 is NOT listening" -ForegroundColor Red
    Write-Host "   Start proxy: .\start-cloud-sql-proxy.ps1" -ForegroundColor Yellow
    exit 1
}

Write-Host ""
Write-Host "2. Testing connection with different methods..." -ForegroundColor Yellow
Write-Host ""

$psqlExe = "C:\Program Files\PostgreSQL\17\bin\psql.exe"
if (-not (Test-Path $psqlExe)) {
    Write-Host "   ❌ psql not found at: $psqlExe" -ForegroundColor Red
    exit 1
}

# Test 1: postgres user
Write-Host "   Test 1: postgres user" -ForegroundColor Gray
$env:PGPASSWORD = "HarmoviaJobs2024"
$result1 = & $psqlExe -h localhost -p 5433 -U postgres -d harmoviajobs -c "SELECT 1;" 2>&1
if ($LASTEXITCODE -eq 0) {
    Write-Host "   ✅ postgres: SUCCESS" -ForegroundColor Green
} else {
    Write-Host "   ❌ postgres: FAILED" -ForegroundColor Red
    Write-Host "      $($result1 -join ' ')" -ForegroundColor Gray
}

# Test 2: appuser
Write-Host "   Test 2: appuser" -ForegroundColor Gray
$env:PGPASSWORD = "HarmoviaJobs2024"
$result2 = & $psqlExe -h localhost -p 5433 -U appuser -d harmoviajobs -c "SELECT 1;" 2>&1
if ($LASTEXITCODE -eq 0) {
    Write-Host "   ✅ appuser: SUCCESS" -ForegroundColor Green
} else {
    Write-Host "   ❌ appuser: FAILED" -ForegroundColor Red
    Write-Host "      $($result2 -join ' ')" -ForegroundColor Gray
}

# Test 3: Try 127.0.0.1 instead of localhost
Write-Host "   Test 3: Using 127.0.0.1 instead of localhost" -ForegroundColor Gray
$env:PGPASSWORD = "HarmoviaJobs2024"
$result3 = & $psqlExe -h 127.0.0.1 -p 5433 -U postgres -d harmoviajobs -c "SELECT 1;" 2>&1
if ($LASTEXITCODE -eq 0) {
    Write-Host "   ✅ 127.0.0.1: SUCCESS" -ForegroundColor Green
} else {
    Write-Host "   ❌ 127.0.0.1: FAILED" -ForegroundColor Red
    Write-Host "      $($result3 -join ' ')" -ForegroundColor Gray
}

$env:PGPASSWORD = $null

Write-Host ""
Write-Host "=== Summary ===" -ForegroundColor Cyan
Write-Host "If all tests failed, check:" -ForegroundColor Yellow
Write-Host "1. Cloud SQL Proxy window for error messages" -ForegroundColor White
Write-Host "2. Verify passwords in Cloud SQL Console" -ForegroundColor White
Write-Host "3. Try: gcloud sql connect harmoviajobs-db --user=postgres" -ForegroundColor White

