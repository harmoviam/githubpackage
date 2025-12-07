# PowerShell script to deploy HarmoviaJobs to Cloud Run
# Usage: .\deploy-to-cloud-run.ps1

$env:PATH += ";C:\Program Files (x86)\Google\Cloud SDK\google-cloud-sdk\bin"

Write-Host "=== HarmoviaJobs Cloud Run Deployment ===" -ForegroundColor Cyan
Write-Host ""

# Get project ID
$projectId = gcloud config get-value project 2>&1
if (-not $projectId -or $projectId -match "error") {
    Write-Host "❌ No GCP project set. Please set a project:" -ForegroundColor Red
    Write-Host "   gcloud config set project YOUR_PROJECT_ID" -ForegroundColor Yellow
    exit 1
}

Write-Host "✅ Project: $projectId" -ForegroundColor Green
Write-Host ""

# Check if Docker is available
$dockerAvailable = Get-Command docker -ErrorAction SilentlyContinue
if (-not $dockerAvailable) {
    Write-Host "❌ Docker is not installed or not in PATH" -ForegroundColor Red
    Write-Host "   Install Docker from: https://www.docker.com/get-started" -ForegroundColor Yellow
    exit 1
}

Write-Host "✅ Docker is available" -ForegroundColor Green
Write-Host ""

# Set variables
$serviceName = "harmoviajobs"
$region = "us-central1"
$imageName = "gcr.io/$projectId/$serviceName"

Write-Host "Service: $serviceName" -ForegroundColor White
Write-Host "Region: $region" -ForegroundColor White
Write-Host "Image: $imageName" -ForegroundColor White
Write-Host ""

# Step 1: Build Docker image
Write-Host "Step 1: Building Docker image..." -ForegroundColor Yellow
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Gray

docker build -t $imageName . 2>&1 | ForEach-Object {
    if ($_ -match "error|Error|ERROR|failed|Failed|FAILED") {
        Write-Host "   ❌ $_" -ForegroundColor Red
    } elseif ($_ -match "Step|Building|Successfully") {
        Write-Host "   $_" -ForegroundColor Green
    } else {
        Write-Host "   $_" -ForegroundColor Gray
    }
}

if ($LASTEXITCODE -ne 0) {
    Write-Host "`n❌ Docker build failed!" -ForegroundColor Red
    exit 1
}

Write-Host "✅ Docker image built successfully" -ForegroundColor Green
Write-Host ""

# Step 2: Push to Container Registry
Write-Host "Step 2: Pushing image to Container Registry..." -ForegroundColor Yellow
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Gray

docker push $imageName 2>&1 | ForEach-Object {
    if ($_ -match "error|Error|ERROR|failed|Failed|FAILED") {
        Write-Host "   ❌ $_" -ForegroundColor Red
    } elseif ($_ -match "Pushed|digest|latest") {
        Write-Host "   ✅ $_" -ForegroundColor Green
    } else {
        Write-Host "   $_" -ForegroundColor Gray
    }
}

if ($LASTEXITCODE -ne 0) {
    Write-Host "`n❌ Docker push failed!" -ForegroundColor Red
    exit 1
}

Write-Host "✅ Image pushed successfully" -ForegroundColor Green
Write-Host ""

# Step 3: Deploy to Cloud Run
Write-Host "Step 3: Deploying to Cloud Run..." -ForegroundColor Yellow
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Gray

# Get current DATABASE_URL from existing service
Write-Host "Getting current service configuration..." -ForegroundColor Gray
$currentService = gcloud run services describe $serviceName --region=$region --format="yaml" 2>&1

$databaseUrl = ""
if ($currentService -match "DATABASE_URL") {
    Write-Host "✅ Found existing DATABASE_URL, will preserve it" -ForegroundColor Green
} else {
    Write-Host "⚠️  No DATABASE_URL found. You may need to set it manually." -ForegroundColor Yellow
    Write-Host "   Format: postgresql://appuser:PASSWORD@/harmoviajobs?host=/cloudsql/PROJECT:REGION:INSTANCE" -ForegroundColor Gray
}

Write-Host "`nDeploying service..." -ForegroundColor Gray

# Build deployment command
$deployArgs = @(
    "run", "deploy", $serviceName,
    "--image", $imageName,
    "--region", $region,
    "--platform", "managed",
    "--allow-unauthenticated",
    "--set-env-vars", "NODE_ENV=production"
)

# Add DATABASE_URL if we have it from current service
if ($databaseUrl) {
    $deployArgs += "--set-env-vars"
    $deployArgs += "DATABASE_URL=$databaseUrl"
}

# Add Cloud SQL connection if DATABASE_URL contains cloudsql
if ($currentService -match "cloudsql") {
    $connName = "harmoviajobs:us-central1:harmoviajobs-db"
    $deployArgs += "--add-cloudsql-instances"
    $deployArgs += $connName
    Write-Host "   Adding Cloud SQL connection: $connName" -ForegroundColor Gray
}

gcloud $deployArgs 2>&1 | ForEach-Object {
    if ($_ -match "error|Error|ERROR|failed|Failed|FAILED") {
        Write-Host "   ❌ $_" -ForegroundColor Red
    } elseif ($_ -match "Deploying|Service|URL|Ready") {
        Write-Host "   ✅ $_" -ForegroundColor Green
    } else {
        Write-Host "   $_" -ForegroundColor White
    }
}

if ($LASTEXITCODE -ne 0) {
    Write-Host "`n❌ Deployment failed!" -ForegroundColor Red
    exit 1
}

Write-Host "`n✅ Deployment successful!" -ForegroundColor Green
Write-Host ""

# Get service URL
Write-Host "Getting service URL..." -ForegroundColor Yellow
$serviceUrl = gcloud run services describe $serviceName --region=$region --format="value(status.url)" 2>&1

if ($serviceUrl -and $serviceUrl -match "https://") {
    Write-Host "`n🎉 Your application is live at:" -ForegroundColor Green
    Write-Host "   $serviceUrl" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "📋 Next Steps:" -ForegroundColor Yellow
    Write-Host "   1. Test the application: $serviceUrl" -ForegroundColor White
    Write-Host "   2. Verify resume parsing feature works" -ForegroundColor White
    Write-Host "   3. Check logs if needed: gcloud logging read 'resource.type=cloud_run_revision'" -ForegroundColor White
} else {
    Write-Host "⚠️  Could not retrieve service URL. Check deployment status:" -ForegroundColor Yellow
    Write-Host "   gcloud run services describe $serviceName --region=$region" -ForegroundColor White
}

Write-Host ""

