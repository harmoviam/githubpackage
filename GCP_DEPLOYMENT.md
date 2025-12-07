# Google Cloud Platform (GCP) Deployment Guide

This guide will help you deploy HarmoviaJobs to Google Cloud Platform.

## Prerequisites

1. **Google Cloud Account**: Sign up at https://cloud.google.com
2. **Google Cloud SDK (gcloud)**: Install from https://cloud.google.com/sdk/docs/install
3. **Docker** (for Cloud Run): Install from https://www.docker.com/get-started
4. **Billing Account**: Enable billing on your GCP project

## Deployment Options

### Option 1: Cloud Run (Recommended) ⭐

Cloud Run is a fully managed serverless platform that automatically scales your application.

#### Advantages:
- Pay only for what you use
- Automatic scaling (0 to N instances)
- Built-in HTTPS
- Easy CI/CD integration
- Container-based deployment

#### Steps:

1. **Set up GCP Project**
   ```bash
   # Login to GCP
   gcloud auth login
   
   # Create a new project (or use existing)
   gcloud projects create harmoviajobs --name="HarmoviaJobs"
   
   # Set the project
   gcloud config set project harmoviajobs
   
   # Enable required APIs
   gcloud services enable cloudbuild.googleapis.com
   gcloud services enable run.googleapis.com
   gcloud services enable sqladmin.googleapis.com
   ```

2. **Set up Cloud SQL (PostgreSQL)**
   ```bash
   # Create Cloud SQL instance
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
   ```

3. **Get Database Connection String**
   ```bash
   # Get connection name
   gcloud sql instances describe harmoviajobs-db --format="value(connectionName)"
   
   # Connection name format: PROJECT_ID:REGION:INSTANCE_NAME
   ```

4. **Build and Deploy**
   ```bash
   # Build Docker image
   docker build -t gcr.io/YOUR_PROJECT_ID/harmoviajobs .
   
   # Push to Container Registry
   docker push gcr.io/YOUR_PROJECT_ID/harmoviajobs
   
   # Deploy to Cloud Run
   gcloud run deploy harmoviajobs \
     --image gcr.io/YOUR_PROJECT_ID/harmoviajobs \
     --platform managed \
     --region us-central1 \
     --allow-unauthenticated \
     --set-env-vars "NODE_ENV=production,DATABASE_URL=postgresql://appuser:PASSWORD@/harmoviajobs?host=/cloudsql/PROJECT_ID:REGION:INSTANCE_NAME" \
     --add-cloudsql-instances PROJECT_ID:REGION:INSTANCE_NAME
   ```

5. **Initialize Database**
   ```bash
   # Connect to Cloud SQL and run schema
   gcloud sql connect harmoviajobs-db --user=postgres
   
   # Or use Cloud SQL Proxy
   # Download: https://cloud.google.com/sql/docs/postgres/sql-proxy
   ./cloud-sql-proxy PROJECT_ID:REGION:INSTANCE_NAME
   
   # Then run from your local machine
   cd server
   DATABASE_URL="postgresql://appuser:PASSWORD@localhost:5432/harmoviajobs" node db/init.js
   ```

### Option 2: App Engine

App Engine is easier to set up but less flexible than Cloud Run.

#### Steps:

1. **Set up GCP Project** (same as Cloud Run)

2. **Set up Cloud SQL** (same as Cloud Run)

3. **Configure app.yaml**
   - The `app.yaml` file is already created
   - Update environment variables in GCP Console

4. **Deploy**
   ```bash
   # Deploy to App Engine
   gcloud app deploy
   
   # Set environment variables
   gcloud app deploy --set-env-vars DATABASE_URL="postgresql://..."
   ```

### Option 3: Compute Engine (VM)

For more control, deploy to a VM instance.

#### Steps:

1. **Create VM Instance**
   ```bash
   gcloud compute instances create harmoviajobs-vm \
     --machine-type=e2-medium \
     --image-family=ubuntu-2204-lts \
     --image-project=ubuntu-os-cloud \
     --boot-disk-size=20GB
   ```

2. **SSH into VM**
   ```bash
   gcloud compute ssh harmoviajobs-vm
   ```

3. **Install dependencies and deploy** (follow local setup instructions)

## Environment Variables

Set these in GCP Console or via gcloud:

### Required:
- `DATABASE_URL`: PostgreSQL connection string
- `NODE_ENV`: Set to `production`
- `PORT`: Set to `8080` (for App Engine) or let Cloud Run handle it

### Optional:
- `JWT_SECRET`: Secret key for JWT tokens
- `FRONTEND_URL`: Your frontend URL (for CORS)

### Setting Environment Variables:

**Cloud Run:**
```bash
gcloud run services update harmoviajobs \
  --set-env-vars "DATABASE_URL=...,NODE_ENV=production" \
  --region us-central1
```

**App Engine:**
Edit `app.yaml` or use:
```bash
gcloud app deploy --set-env-vars DATABASE_URL="..."
```

## Database Setup

### Using Cloud SQL Proxy (Local Development)

1. **Download Cloud SQL Proxy**
   ```bash
   # Linux/Mac
   curl -o cloud-sql-proxy https://storage.googleapis.com/cloud-sql-connectors/cloud-sql-proxy/v2.8.0/cloud-sql-proxy.linux.amd64
   chmod +x cloud-sql-proxy
   
   # Windows
   # Download from: https://storage.googleapis.com/cloud-sql-connectors/cloud-sql-proxy/v2.8.0/cloud-sql-proxy.windows.amd64.exe
   ```

2. **Run Proxy**
   ```bash
   ./cloud-sql-proxy PROJECT_ID:REGION:INSTANCE_NAME
   ```

3. **Connect**
   ```bash
   # Use localhost:5432 as if it's a local database
   DATABASE_URL="postgresql://user:password@localhost:5432/harmoviajobs"
   ```

### Initialize Database Schema

```bash
# Using Cloud SQL Proxy
cd server
DATABASE_URL="postgresql://appuser:PASSWORD@localhost:5432/harmoviajobs" node db/init.js

# Or connect directly via gcloud
gcloud sql connect harmoviajobs-db --user=postgres
# Then run: \i server/db/schema.sql
```

## CI/CD with Cloud Build

1. **Connect Repository** (GitHub, GitLab, etc.)
   - Go to Cloud Build → Triggers
   - Connect your repository

2. **Create Build Trigger**
   - Use the `cloudbuild.yaml` file
   - Set trigger on push to `main` branch

3. **Automatic Deployment**
   - Every push to main will build and deploy automatically

## Custom Domain

### Cloud Run:
```bash
gcloud run domain-mappings create \
  --service harmoviajobs \
  --domain yourdomain.com \
  --region us-central1
```

### App Engine:
```bash
gcloud app domain-mappings create yourdomain.com
```

## Monitoring and Logging

- **Cloud Logging**: Automatic log collection
- **Cloud Monitoring**: Performance metrics
- **Error Reporting**: Automatic error tracking

View logs:
```bash
# Cloud Run
gcloud run services logs read harmoviajobs --region us-central1

# App Engine
gcloud app logs tail -s default
```

## Cost Estimation

### Cloud Run (Pay per use):
- Free tier: 2 million requests/month
- After free tier: ~$0.40 per million requests
- CPU/Memory: ~$0.00002400 per vCPU-second

### Cloud SQL:
- db-f1-micro: ~$7.67/month
- db-g1-small: ~$25/month

### App Engine:
- Free tier: 28 instance-hours/day
- Standard environment: ~$0.05 per instance-hour

## Troubleshooting

### Database Connection Issues

1. **Check Cloud SQL Instance**
   ```bash
   gcloud sql instances describe harmoviajobs-db
   ```

2. **Verify Connection String**
   - Format: `postgresql://user:password@/database?host=/cloudsql/INSTANCE_CONNECTION_NAME`
   - For App Engine/Cloud Run, use Unix socket connection

3. **Check Firewall Rules**
   - Cloud SQL should allow connections from App Engine/Cloud Run

### Deployment Issues

1. **Check Build Logs**
   ```bash
   gcloud builds list
   gcloud builds log BUILD_ID
   ```

2. **Check Service Logs**
   ```bash
   gcloud run services logs read harmoviajobs --region us-central1
   ```

3. **Verify Environment Variables**
   ```bash
   gcloud run services describe harmoviajobs --region us-central1
   ```

## Security Best Practices

1. **Use Secret Manager** for sensitive data:
   ```bash
   # Store secret
   echo -n "your-secret" | gcloud secrets create jwt-secret --data-file=-
   
   # Use in Cloud Run
   gcloud run services update harmoviajobs \
     --update-secrets JWT_SECRET=jwt-secret:latest
   ```

2. **Enable IAM** for access control
3. **Use HTTPS** (automatic with Cloud Run/App Engine)
4. **Regular security updates**

## Next Steps

1. Set up monitoring alerts
2. Configure custom domain
3. Set up backup strategy for Cloud SQL
4. Enable Cloud CDN for static assets
5. Set up staging environment

## Support

- GCP Documentation: https://cloud.google.com/docs
- Cloud Run: https://cloud.google.com/run/docs
- App Engine: https://cloud.google.com/appengine/docs
- Cloud SQL: https://cloud.google.com/sql/docs

