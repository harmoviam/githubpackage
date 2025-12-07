# Deploy to Google Cloud Platform

## Quick Deployment Options

### Option 1: Cloud Build (Recommended - No Docker Required) ⭐

Cloud Build runs in the cloud, so you don't need Docker installed locally.

```bash
# Submit build to Cloud Build
gcloud builds submit --config cloudbuild.yaml
```

This will:
1. ✅ Build the Docker image in the cloud
2. ✅ Push to Container Registry
3. ✅ Deploy to Cloud Run
4. ✅ Set all environment variables

### Option 2: Install Docker and Use Script

1. **Install Docker Desktop**: https://www.docker.com/products/docker-desktop
2. **Run deployment script**:
   ```powershell
   .\deploy-to-cloud-run.ps1
   ```

### Option 3: Manual gcloud Commands

```bash
# Build and deploy in one command
gcloud builds submit --config cloudbuild.yaml
```

## Prerequisites Check

Run these to verify setup:

```bash
# Check GCP project
gcloud config get-value project

# Check if APIs are enabled
gcloud services list --enabled | grep -E "cloudbuild|run|sql"

# Enable required APIs if needed
gcloud services enable cloudbuild.googleapis.com
gcloud services enable run.googleapis.com
gcloud services enable sqladmin.googleapis.com
```

## Environment Variables

Make sure these are set in Cloud Run:

- `DATABASE_URL`: PostgreSQL connection string
- `NODE_ENV`: `production`
- `PORT`: `8080` (auto-set by Cloud Run)

## After Deployment

1. **Get service URL**:
   ```bash
   gcloud run services describe harmoviajobs --region=us-central1 --format="value(status.url)"
   ```

2. **Test the application**:
   - Visit the service URL
   - Check `/api/health` endpoint
   - Test course video functionality

3. **View logs**:
   ```bash
   gcloud run services logs read harmoviajobs --region=us-central1
   ```

## Troubleshooting

### Build Fails
- Check `cloudbuild.yaml` syntax
- Verify project ID is correct
- Check billing is enabled

### Deployment Fails
- Verify Cloud Run API is enabled
- Check service account permissions
- Verify database connection string

### App Not Working
- Check Cloud Run logs
- Verify environment variables
- Test database connection

