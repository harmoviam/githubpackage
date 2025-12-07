# Script to connect to Cloud SQL PostgreSQL from command prompt
# Usage: .\connect-db-cmd.ps1

Write-Host "=== Connecting to Cloud SQL PostgreSQL ===" -ForegroundColor Cyan
Write-Host ""

# Check if psql is installed (search in PATH and common locations)
$psqlPath = Get-Command psql -ErrorAction SilentlyContinue
if (-not $psqlPath) {
    # Search in common PostgreSQL installation locations
    $searchPaths = @(
        "C:\Program Files\PostgreSQL\*\bin\psql.exe",
        "C:\Program Files (x86)\PostgreSQL\*\bin\psql.exe",
        "C:\Program Files\pgAdmin 4\runtime\psql.exe",
        "C:\Program Files (x86)\pgAdmin 4\runtime\psql.exe"
    )
    
    $found = $null
    foreach ($pattern in $searchPaths) {
        $matches = Get-ChildItem -Path ($pattern -replace '\\\*.*', '') -Filter "psql.exe" -Recurse -ErrorAction SilentlyContinue | Select-Object -First 1
        if ($matches) {
            $found = $matches.FullName
            break
        }
    }
    
    if ($found) {
        $psqlPath = @{Source = $found}
        Write-Host "✅ Found psql at: $found" -ForegroundColor Green
    } else {
        Write-Host "❌ psql is not installed!" -ForegroundColor Red
        Write-Host ""
        Write-Host "Install PostgreSQL client tools:" -ForegroundColor Yellow
        Write-Host "1. Download from: https://www.postgresql.org/download/windows/" -ForegroundColor Cyan
        Write-Host "2. Or use pgAdmin's bundled psql (if installed)" -ForegroundColor Cyan
        exit 1
    }
}

Write-Host "✅ psql found at: $($psqlPath.Source)" -ForegroundColor Green
Write-Host ""

# Check if proxy is running
Write-Host "Checking if Cloud SQL Proxy is running..." -ForegroundColor Yellow
$port5433 = netstat -ano | Select-String ":5433.*LISTENING"
if (-not $port5433) {
    Write-Host "❌ Port 5433 is NOT listening!" -ForegroundColor Red
    Write-Host ""
    Write-Host "Start the Cloud SQL Proxy first:" -ForegroundColor Yellow
    Write-Host "   .\start-cloud-sql-proxy.ps1" -ForegroundColor White
    Write-Host ""
    Write-Host "Then run this script again." -ForegroundColor Yellow
    exit 1
}

Write-Host "✅ Proxy is running on port 5433" -ForegroundColor Green
Write-Host ""

# Get the actual psql executable path
if ($psqlPath.Source) {
    $psqlExe = $psqlPath.Source
} else {
    $psqlExe = $psqlPath
}

# Connection details (using dbHost instead of host to avoid PowerShell built-in variable)
$dbHost = "localhost"
$dbPort = "5433"
$database = "harmoviajobs"
$username = "appuser"
$password = "HarmoviaJobs2024"

Write-Host "Connection Details:" -ForegroundColor Cyan
Write-Host "   Host: $dbHost" -ForegroundColor White
Write-Host "   Port: $dbPort" -ForegroundColor White
Write-Host "   Database: $database" -ForegroundColor White
Write-Host "   Username: $username" -ForegroundColor White
Write-Host ""

# Try connection with password in environment variable first
$env:PGPASSWORD = $password

Write-Host "Connecting to database..." -ForegroundColor Yellow
Write-Host "Type \q to exit" -ForegroundColor Gray
Write-Host ""

# Test connection first
$testResult = & $psqlExe -h $dbHost -p $dbPort -U $username -d $database -c "SELECT 1;" 2>&1

if ($LASTEXITCODE -eq 0 -or ($testResult -notmatch "error|fatal|failed")) {
    # Connection successful, start interactive session
    Write-Host "✅ Connection successful! Starting interactive session..." -ForegroundColor Green
    Write-Host ""
    & $psqlExe -h $dbHost -p $dbPort -U $username -d $database
} else {
    # Password authentication failed, try interactive mode
    Write-Host "⚠️  Password authentication failed with environment variable" -ForegroundColor Yellow
    Write-Host "Trying interactive mode (you'll be prompted for password)..." -ForegroundColor Yellow
    Write-Host ""
    $env:PGPASSWORD = $null
    & $psqlExe -h $dbHost -p $dbPort -U $username -d $database
}

# Clear password from environment
$env:PGPASSWORD = $null

