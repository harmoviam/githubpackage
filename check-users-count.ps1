# PowerShell script to check users in the database
# This connects via Cloud SQL Proxy or direct connection

Write-Host "Checking users in HarmoviaJobs database..." -ForegroundColor Green

# Option 1: If you have Cloud SQL Proxy running locally
# Set the DATABASE_URL
$env:DATABASE_URL = "postgresql://appuser:HarmoviaJobs2024!@localhost:5432/harmoviajobs"

# Option 2: Direct connection (if allowed)
# $env:DATABASE_URL = "postgresql://appuser:HarmoviaJobs2024!@/harmoviajobs?host=/cloudsql/harmoviajobs:us-central1:harmoviajobs-db"

Write-Host "`nConnecting to database..." -ForegroundColor Yellow

# You can use psql if you have it installed
# Or use Node.js script (see check-users.js)

Write-Host "`nTo check users, use one of these methods:" -ForegroundColor Cyan
Write-Host "1. Cloud Shell: gcloud sql connect harmoviajobs-db --user=postgres --database=harmoviajobs" -ForegroundColor White
Write-Host "2. Run: node server/db/check-users.js" -ForegroundColor White
Write-Host "3. Use Cloud SQL Proxy and psql" -ForegroundColor White
