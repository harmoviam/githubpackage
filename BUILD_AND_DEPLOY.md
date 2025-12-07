# Build and Deploy to Cloud

## Quick Deployment Guide

### Prerequisites
- ✅ Docker installed
- ✅ Google Cloud SDK (gcloud) installed
- ✅ GCP project set up
- ✅ Cloud SQL database configured

## Option 1: Deploy Using PowerShell Script (Easiest)

```powershell
.\deploy-to-cloud-run.ps1
```

This script will:
1. Build the Docker image
2. Push to Google Container Registry
3. Deploy to Cloud Run
4. Set environment variables

## Option 2: Manual Deployment

### Step 1: Build Docker Image

```bash
# Set your GCP project ID
export PROJECT_ID=your-project-id
gcloud config set project $PROJECT_ID

# Build the image
docker build -t gcr.io/$PROJECT_ID/harmoviajobs .
```

### Step 2: Push to Container Registry

```bash
# Authenticate Docker with GCP
gcloud auth configure-docker

# Push the image
docker push gcr.io/$PROJECT_ID/harmoviajobs
```

### Step 3: Deploy to Cloud Run

```bash
gcloud run deploy harmoviajobs \
  --image gcr.io/$PROJECT_ID/harmoviajobs \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated \
  --set-env-vars "NODE_ENV=production,DATABASE_URL=your-database-url" \
  --add-cloudsql-instances PROJECT_ID:REGION:INSTANCE_NAME \
  --memory 512Mi \
  --cpu 1 \
  --timeout 300
```

## Option 3: Using Cloud Build (CI/CD)

```bash
# Submit build to Cloud Build
gcloud builds submit --config cloudbuild.yaml
```

This will automatically:
- Build the Docker image
- Push to Container Registry
- Deploy to Cloud Run

## Environment Variables Needed

Set these in Cloud Run:
- `DATABASE_URL`: Your PostgreSQL connection string
- `NODE_ENV`: `production`
- `PORT`: `8080` (Cloud Run sets this automatically)
- `GOOGLE_CLIENT_ID`: (if using Google OAuth)
- `GOOGLE_CLIENT_SECRET`: (if using Google OAuth)

## Verify Deployment

After deployment, check:
1. Service URL: `https://harmoviajobs-XXXXX.run.app`
2. Health endpoint: `https://harmoviajobs-XXXXX.run.app/api/health`
3. Frontend: `https://harmoviajobs-XXXXX.run.app`

## Troubleshooting

### Build Fails
- Check Dockerfile syntax
- Verify all dependencies in package.json
- Check Node version (should be 20)

### Deployment Fails
- Verify GCP project is set
- Check billing is enabled
- Verify Cloud Run API is enabled

### App Not Working
- Check Cloud Run logs: `gcloud run services logs read harmoviajobs`
- Verify environment variables are set
- Check database connection

