# Quick Fix for Cloud Run Internal Server Error

## Problem
Error on: https://harmoviajobs-598229016670.us-central1.run.app/employer/register

**Root Cause**: Database schema (tables) not deployed. The `employers` table doesn't exist.

## Quick Fix (5 Minutes)

### Step 1: Open Cloud Shell
Go to: https://shell.cloud.google.com

### Step 2: Upload Schema File
1. In Cloud Shell, click the three-dot menu (⋮)
2. Select **"Upload file"**
3. Upload: `server/db/schema.sql`
   - Or copy-paste the file content

### Step 3: Connect to Database
```bash
gcloud sql connect harmoviajobs-db --user=postgres
```
Enter password: `Test1234` (or whatever you set)

### Step 4: Deploy Schema
```sql
-- Connect to harmoviajobs database
\c harmoviajobs

-- Run the schema file
\i schema.sql
```

### Step 5: Grant Permissions to appuser
```sql
-- Grant all permissions
GRANT ALL PRIVILEGES ON DATABASE harmoviajobs TO appuser;
GRANT ALL ON SCHEMA public TO appuser;
GRANT USAGE ON SCHEMA public TO appuser;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO appuser;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO appuser;
```

### Step 6: Verify Tables Created
```sql
-- List all tables
\dt

-- Should see: employers, users, jobs, courses, etc.
```

### Step 7: Test Registration
Go back to: https://harmoviajobs-598229016670.us-central1.run.app/employer/register

It should work now! ✅

## Verify It Worked

```sql
-- Check if employers table exists
SELECT COUNT(*) FROM employers;

-- Should return 0 (no employers yet, but table exists)
```

## If Still Getting Errors

### Check Password
```bash
# Reset appuser password
gcloud sql users set-password appuser \
  --instance=harmoviajobs-db \
  --password="HarmoviaJobs2024!"
```

### Update Cloud Run (if password changed)
```bash
gcloud run services update harmoviajobs \
  --region=us-central1 \
  --set-env-vars "DATABASE_URL=postgresql://appuser:HarmoviaJobs2024!@/harmoviajobs?host=/cloudsql/harmoviajobs:us-central1:harmoviajobs-db"
```

### Check Logs
```bash
gcloud logging read "resource.type=cloud_run_revision AND resource.labels.service_name=harmoviajobs" \
  --limit=10 \
  --format="table(timestamp,severity,textPayload)"
```

## What Gets Created

The schema creates:
- ✅ `employers` table (needed for registration)
- ✅ `users` table
- ✅ `jobs` table
- ✅ `job_applications` table
- ✅ `courses` and related tables
- ✅ All indexes

## Application URL
**Your app is live at:**
https://harmoviajobs-598229016670.us-central1.run.app

