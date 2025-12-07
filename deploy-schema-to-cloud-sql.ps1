# Script to deploy database schema to Cloud SQL
# Usage: .\deploy-schema-to-cloud-sql.ps1

Write-Host "=== Deploying Database Schema to Cloud SQL ===" -ForegroundColor Cyan
Write-Host ""

$env:PATH += ";C:\Program Files (x86)\Google\Cloud SDK\google-cloud-sdk\bin"

# Check if schema file exists
$schemaPath = "server\db\schema.sql"
if (-not (Test-Path $schemaPath)) {
    Write-Host "❌ Schema file not found at: $schemaPath" -ForegroundColor Red
    exit 1
}

Write-Host "✅ Found schema file: $schemaPath" -ForegroundColor Green
Write-Host ""

# Get connection details
$instanceName = "harmoviajobs-db"
$databaseName = "harmoviajobs"
$userName = "postgres"

Write-Host "Instance: $instanceName" -ForegroundColor White
Write-Host "Database: $databaseName" -ForegroundColor White
Write-Host "User: $userName" -ForegroundColor White
Write-Host ""

# Method 1: Try using Cloud Shell (Recommended)
Write-Host "=== Method 1: Using Cloud Shell (Recommended) ===" -ForegroundColor Cyan
Write-Host ""
Write-Host "Since we're having proxy authentication issues, the best way is:" -ForegroundColor Yellow
Write-Host ""
Write-Host "1. Open Cloud Shell in GCP Console:" -ForegroundColor White
Write-Host "   https://shell.cloud.google.com" -ForegroundColor Cyan
Write-Host ""
Write-Host "2. Upload the schema file:" -ForegroundColor White
Write-Host "   - Click the three-dot menu (⋮) in Cloud Shell" -ForegroundColor Gray
Write-Host "   - Select 'Upload file'" -ForegroundColor Gray
Write-Host "   - Upload: server/db/schema.sql" -ForegroundColor Gray
Write-Host ""
Write-Host "3. Connect to database:" -ForegroundColor White
Write-Host "   gcloud sql connect $instanceName --user=$userName" -ForegroundColor Cyan
Write-Host ""
Write-Host "4. Create database (if needed):" -ForegroundColor White
Write-Host "   CREATE DATABASE $databaseName;" -ForegroundColor Cyan
Write-Host "   \c $databaseName" -ForegroundColor Cyan
Write-Host ""
Write-Host "5. Run schema:" -ForegroundColor White
Write-Host "   \i schema.sql" -ForegroundColor Cyan
Write-Host ""

# Method 2: Try via proxy if working
Write-Host "=== Method 2: Via Proxy (If Authentication Works) ===" -ForegroundColor Cyan
Write-Host ""
Write-Host "If proxy authentication is working, you can run:" -ForegroundColor Yellow
Write-Host ""
Write-Host "`$env:PGPASSWORD = 'Test1234'" -ForegroundColor White
Write-Host "psql -h 127.0.0.1 -p 5433 -U $userName -d postgres -f $schemaPath" -ForegroundColor White
Write-Host ""

# Check if proxy is running
$port5433 = netstat -ano | Select-String ":5433.*LISTENING"
if ($port5433) {
    Write-Host "✅ Proxy is running on port 5433" -ForegroundColor Green
    Write-Host "You can try Method 2 if authentication works" -ForegroundColor Yellow
} else {
    Write-Host "❌ Proxy is not running" -ForegroundColor Red
    Write-Host "Start it with: .\start-cloud-sql-proxy.ps1" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "=== Method 3: Manual via Cloud SQL Console ===" -ForegroundColor Cyan
Write-Host ""
Write-Host "1. Go to: https://console.cloud.google.com/sql/instances/$instanceName" -ForegroundColor Cyan
Write-Host "2. Click 'Databases' → Create database: $databaseName" -ForegroundColor White
Write-Host "3. Use Cloud Shell or query interface to run schema.sql" -ForegroundColor White
Write-Host ""

# Display schema file location
Write-Host "=== Schema File Location ===" -ForegroundColor Cyan
Write-Host "Full path: $((Resolve-Path $schemaPath).Path)" -ForegroundColor White
Write-Host ""
Write-Host "The schema includes:" -ForegroundColor Yellow
Write-Host "- UUID extension" -ForegroundColor Gray
Write-Host "- users table" -ForegroundColor Gray
Write-Host "- employers table" -ForegroundColor Gray
Write-Host "- jobs table" -ForegroundColor Gray
Write-Host "- job_applications table" -ForegroundColor Gray
Write-Host "- courses and related tables" -ForegroundColor Gray
Write-Host "- password_reset_tokens table" -ForegroundColor Gray
Write-Host "- All indexes" -ForegroundColor Gray

