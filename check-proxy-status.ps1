# Quick script to check if Cloud SQL Proxy is running
# Usage: .\check-proxy-status.ps1

Write-Host "=== Cloud SQL Proxy Status Check ===" -ForegroundColor Cyan
Write-Host ""

# Method 1: Check for proxy process
Write-Host "1. Checking for proxy process..." -ForegroundColor Yellow
$proxyProcess = Get-Process -Name "cloud-sql-proxy" -ErrorAction SilentlyContinue
if ($proxyProcess) {
    Write-Host "   ✅ Proxy process found!" -ForegroundColor Green
    Write-Host "   Process ID: $($proxyProcess.Id)" -ForegroundColor White
    Write-Host "   Process Name: $($proxyProcess.ProcessName)" -ForegroundColor White
    Write-Host "   Path: $($proxyProcess.Path)" -ForegroundColor Gray
} else {
    Write-Host "   ❌ Proxy process NOT found" -ForegroundColor Red
    Write-Host "   (Note: Process may be named differently)" -ForegroundColor Yellow
}

Write-Host ""

# Method 2: Check if port 5433 is listening
Write-Host "2. Checking if port 5433 is listening..." -ForegroundColor Yellow
$port5433 = netstat -ano | Select-String ":5433.*LISTENING"
if ($port5433) {
    Write-Host "   ✅ Port 5433 is LISTENING" -ForegroundColor Green
    $pid = ($port5433 -split '\s+')[-1]
    Write-Host "   Process ID using port: $pid" -ForegroundColor White
    $process = Get-Process -Id $pid -ErrorAction SilentlyContinue
    if ($process) {
        Write-Host "   Process: $($process.ProcessName)" -ForegroundColor White
        Write-Host "   Path: $($process.Path)" -ForegroundColor Gray
    }
} else {
    Write-Host "   ❌ Port 5433 is NOT listening" -ForegroundColor Red
    Write-Host "   Proxy is likely not running" -ForegroundColor Yellow
}

Write-Host ""

# Method 3: Test connection
Write-Host "3. Testing connection to localhost:5433..." -ForegroundColor Yellow
try {
    $tcpClient = New-Object System.Net.Sockets.TcpClient
    $tcpClient.Connect("localhost", 5433)
    Write-Host "   ✅ Successfully connected to localhost:5433!" -ForegroundColor Green
    $tcpClient.Close()
} catch {
    Write-Host "   ❌ Cannot connect to localhost:5433" -ForegroundColor Red
    Write-Host "   Error: $_" -ForegroundColor Red
}

Write-Host ""

# Summary
Write-Host "=== Summary ===" -ForegroundColor Cyan
$isRunning = ($proxyProcess -or $port5433)
if ($isRunning) {
    Write-Host "✅ Cloud SQL Proxy appears to be RUNNING" -ForegroundColor Green
    Write-Host ""
    Write-Host "You can connect in pgAdmin with:" -ForegroundColor White
    Write-Host "   Host: localhost" -ForegroundColor Gray
    Write-Host "   Port: 5433" -ForegroundColor Gray
} else {
    Write-Host "❌ Cloud SQL Proxy does NOT appear to be running" -ForegroundColor Red
    Write-Host ""
    Write-Host "To start it, run:" -ForegroundColor Yellow
    Write-Host "   .\start-cloud-sql-proxy.ps1" -ForegroundColor White
}

