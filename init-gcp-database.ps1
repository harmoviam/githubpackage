# Script to initialize GCP Cloud SQL database schema
# Usage: .\init-gcp-database.ps1

$env:PATH += ";C:\Program Files (x86)\Google\Cloud SDK\google-cloud-sdk\bin"

Write-Host "=== GCP Database Schema Initialization ===" -ForegroundColor Cyan

# Wait for instance to be ready
Write-Host "`nWaiting for Cloud SQL instance to be ready..." -ForegroundColor Yellow
$maxWait = 300 # 5 minutes
$waited = 0
$interval = 10

while ($waited -lt $maxWait) {
    $status = gcloud sql instances describe harmoviajobs-db --format="value(state)" 2>$null
    if ($status -eq "RUNNABLE") {
        Write-Host "✅ Instance is ready!" -ForegroundColor Green
        break
    }
    Write-Host "  Status: $status (waiting...)" -ForegroundColor Gray
    Start-Sleep -Seconds $interval
    $waited += $interval
}

if ($status -ne "RUNNABLE") {
    Write-Host "❌ Instance is not ready after 5 minutes" -ForegroundColor Red
    Write-Host "Please check the instance status manually" -ForegroundColor Yellow
    exit 1
}

# Verify user exists
Write-Host "`nVerifying database user..." -ForegroundColor Yellow
$users = gcloud sql users list --instance=harmoviajobs-db 2>$null
if ($users -notmatch "appuser") {
    Write-Host "Creating database user..." -ForegroundColor Yellow
    gcloud sql users create appuser --instance=harmoviajobs-db --password="HarmoviaJobs2024!" 2>&1
}

# Get connection name
$connName = gcloud sql instances describe harmoviajobs-db --format="value(connectionName)"
Write-Host "Connection Name: $connName" -ForegroundColor Green

Write-Host "`n=== Schema Initialization Options ===" -ForegroundColor Cyan
Write-Host "`nOption 1: Use gcloud sql connect (Interactive)" -ForegroundColor Yellow
Write-Host "  Run: gcloud sql connect harmoviajobs-db --user=postgres" -ForegroundColor White
Write-Host "  Then: \c harmoviajobs" -ForegroundColor White
Write-Host "  Then: Copy and paste contents of server/db/schema.sql" -ForegroundColor White

Write-Host "`nOption 2: Initialize after deployment" -ForegroundColor Yellow
Write-Host "  The schema will be initialized automatically when you deploy" -ForegroundColor White
Write-Host "  The server code includes database initialization on startup" -ForegroundColor White

Write-Host "`nOption 3: Use Cloud SQL Proxy (if available)" -ForegroundColor Yellow
Write-Host "  Download Cloud SQL Proxy and connect locally" -ForegroundColor White

Write-Host "`n💡 Recommended: Initialize after deployment" -ForegroundColor Cyan
Write-Host "   The server will automatically create tables on first startup" -ForegroundColor White

