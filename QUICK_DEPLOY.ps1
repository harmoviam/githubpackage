# Quick Deploy Script for HarmoviaJobs
# This uses Cloud Build (no Docker required locally)

Write-Host "=== HarmoviaJobs Cloud Deployment ===" -ForegroundColor Cyan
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

# Check if cloudbuild.yaml exists
if (-not (Test-Path "cloudbuild.yaml")) {
    Write-Host "❌ cloudbuild.yaml not found!" -ForegroundColor Red
    exit 1
}

Write-Host "✅ Found cloudbuild.yaml" -ForegroundColor Green
Write-Host ""

# Check if required APIs are enabled
Write-Host "Checking required APIs..." -ForegroundColor Yellow
$apis = @("cloudbuild.googleapis.com", "run.googleapis.com", "sqladmin.googleapis.com")
foreach ($api in $apis) {
    $enabled = gcloud services list --enabled --filter="name:$api" --format="value(name)" 2>&1
    if ($enabled -match $api) {
        Write-Host "   ✅ $api" -ForegroundColor Green
    } else {
        Write-Host "   ⚠️  $api not enabled. Enabling..." -ForegroundColor Yellow
        gcloud services enable $api 2>&1 | Out-Null
        Write-Host "   ✅ $api enabled" -ForegroundColor Green
    }
}

Write-Host ""
Write-Host "🚀 Starting Cloud Build deployment..." -ForegroundColor Cyan
Write-Host "   This will build and deploy your application to Cloud Run" -ForegroundColor Gray
Write-Host ""

# Submit build
gcloud builds submit --config cloudbuild.yaml 2>&1 | ForEach-Object {
    if ($_ -match "error|Error|ERROR|failed|Failed|FAILED") {
        Write-Host "   ❌ $_" -ForegroundColor Red
    } elseif ($_ -match "SUCCESS|Deploying|Service|URL|Ready") {
        Write-Host "   ✅ $_" -ForegroundColor Green
    } elseif ($_ -match "Step|Building|Pushing") {
        Write-Host "   $_" -ForegroundColor Cyan
    } else {
        Write-Host "   $_" -ForegroundColor Gray
    }
}

if ($LASTEXITCODE -eq 0) {
    Write-Host ""
    Write-Host "✅ Deployment completed successfully!" -ForegroundColor Green
    Write-Host ""
    
    # Get service URL
    $serviceUrl = gcloud run services describe harmoviajobs --region=us-central1 --format="value(status.url)" 2>&1
    
    if ($serviceUrl -and $serviceUrl -match "https://") {
        Write-Host "🎉 Your application is live at:" -ForegroundColor Green
        Write-Host "   $serviceUrl" -ForegroundColor Cyan
        Write-Host ""
        Write-Host "📋 Test endpoints:" -ForegroundColor Yellow
        Write-Host "   - Homepage: $serviceUrl" -ForegroundColor White
        Write-Host "   - API Health: $serviceUrl/api/health" -ForegroundColor White
        Write-Host "   - Courses: $serviceUrl/courses" -ForegroundColor White
    }
} else {
    Write-Host ""
    Write-Host "❌ Deployment failed. Check the logs above for details." -ForegroundColor Red
    Write-Host ""
    Write-Host "💡 Troubleshooting:" -ForegroundColor Yellow
    Write-Host "   1. Check billing is enabled on your GCP project" -ForegroundColor White
    Write-Host "   2. Verify Cloud Run API is enabled" -ForegroundColor White
    Write-Host "   3. Check Cloud Build logs: gcloud builds list" -ForegroundColor White
}

Write-Host ""

