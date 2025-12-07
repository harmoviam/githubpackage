# GCP Quick Start Guide

## Prerequisites Checklist

- [ ] Google Cloud account with billing enabled
- [ ] Google Cloud SDK installed (`gcloud`)
- [ ] Docker installed (for Cloud Run)
- [ ] Project created in GCP Console

## Quick Deployment (5 Steps)

### 1. Initialize GCP Project

```bash
# Login
gcloud auth login

# Create project (or use existing)
gcloud projects create harmoviajobs --name="HarmoviaJobs"
gcloud config set project harmoviajobs

# Enable APIs
gcloud services enable cloudbuild.googleapis.com
gcloud services enable run.googleapis.com
gcloud services enable sqladmin.googleapis.com
```

### 2. Create Cloud SQL Database

```bash
# Create PostgreSQL instance
gcloud sql instances create harmoviajobs-db \
  --database-version=POSTGRES_15 \
  --tier=db-f1-micro \
  --region=us-central1 \
  --root-password=YOUR_SECURE_PASSWORD

# Create database
gcloud sql databases create harmoviajobs --instance=harmoviajobs-db

# Create user
gcloud sql users create appuser \
  --instance=harmoviajobs-db \
  --password=YOUR_USER_PASSWORD

# Get connection name
gcloud sql instances describe harmoviajobs-db --format="value(connectionName)"
# Save this: PROJECT_ID:REGION:INSTANCE_NAME
```

### 3. Build Database Connection String

Format:
```
postgresql://appuser:PASSWORD@/harmoviajobs?host=/cloudsql/PROJECT_ID:REGION:INSTANCE_NAME
```

### 4. Deploy to Cloud Run

**Option A: Using deployment script**
```bash
npm run deploy:cloud-run
```

**Option B: Manual deployment**
```bash
# Build image
docker build -t gcr.io/YOUR_PROJECT_ID/harmoviajobs .

# Push to registry
docker push gcr.io/YOUR_PROJECT_ID/harmoviajobs

# Deploy
gcloud run deploy harmoviajobs \
  --image gcr.io/YOUR_PROJECT_ID/harmoviajobs \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated \
  --set-env-vars "NODE_ENV=production,DATABASE_URL=postgresql://appuser:PASSWORD@/harmoviajobs?host=/cloudsql/PROJECT_ID:REGION:INSTANCE_NAME" \
  --add-cloudsql-instances PROJECT_ID:REGION:INSTANCE_NAME
```

### 5. Initialize Database Schema

```bash
# Download Cloud SQL Proxy
# Linux/Mac:
curl -o cloud-sql-proxy https://storage.googleapis.com/cloud-sql-connectors/cloud-sql-proxy/v2.8.0/cloud-sql-proxy.linux.amd64
chmod +x cloud-sql-proxy

# Windows: Download from GCP Console

# Run proxy (in separate terminal)
./cloud-sql-proxy PROJECT_ID:REGION:INSTANCE_NAME

# Initialize database (in another terminal)
cd server
DATABASE_URL="postgresql://appuser:PASSWORD@localhost:5432/harmoviajobs" node db/init.js
```

## Get Your App URL

```bash
gcloud run services describe harmoviajobs --region us-central1 --format="value(status.url)"
```

## Common Commands

### View Logs
```bash
gcloud run services logs read harmoviajobs --region us-central1
```

### Update Environment Variables
```bash
gcloud run services update harmoviajobs \
  --set-env-vars "DATABASE_URL=..." \
  --region us-central1
```

### Redeploy
```bash
npm run deploy:cloud-run
```

## Troubleshooting

### Database Connection Issues
- Verify Cloud SQL instance is running
- Check connection string format
- Ensure Cloud Run has Cloud SQL connection

### Build Failures
- Check Dockerfile syntax
- Verify all dependencies in package.json
- Check Cloud Build logs: `gcloud builds list`

### Deployment Errors
- Verify APIs are enabled
- Check IAM permissions
- Review service logs

## Cost Optimization

- Use `db-f1-micro` for development (free tier eligible)
- Set Cloud Run min instances to 0 (pay per use)
- Enable Cloud CDN for static assets
- Use Cloud Storage for file uploads

## Next Steps

1. Set up custom domain
2. Configure CI/CD with Cloud Build
3. Set up monitoring and alerts
4. Enable Cloud CDN
5. Configure backups for Cloud SQL

For detailed information, see [GCP_DEPLOYMENT.md](./GCP_DEPLOYMENT.md)

