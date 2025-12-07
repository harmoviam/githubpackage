# Fix Internal Server Error on Cloud Run

## Error
Getting "Internal server error" on: https://harmoviajobs-598229016670.us-central1.run.app/employer/register

## Root Cause
The logs show `auth_failed` from PostgreSQL, which means:
- ❌ Database connection is failing
- ❌ Either database doesn't exist, tables don't exist, or authentication is wrong

## Current Configuration
- **DATABASE_URL**: `postgresql://appuser:HarmoviaJobs2024!@/harmoviajobs?host=/cloudsql/harmoviajobs:us-central1:harmoviajobs-db`
- **Connection Method**: Unix socket via Cloud SQL Proxy
- **User**: `appuser`
- **Database**: `harmoviajobs`

## Fix Steps

### Step 1: Verify Database Exists

```bash
gcloud sql databases list --instance=harmoviajobs-db
```

If `harmoviajobs` database doesn't exist, create it:
```bash
gcloud sql databases create harmoviajobs --instance=harmoviajobs-db
```

### Step 2: Deploy Database Schema

The `employers` table needs to exist. Deploy the schema:

**Using Cloud Shell (Recommended):**
1. Open: https://shell.cloud.google.com
2. Upload `server/db/schema.sql`
3. Connect: `gcloud sql connect harmoviajobs-db --user=postgres`
4. Create database: `CREATE DATABASE harmoviajobs;`
5. Connect: `\c harmoviajobs`
6. Run schema: `\i schema.sql`

See `DEPLOY_SCHEMA_TO_CLOUD_SQL.md` for detailed instructions.

### Step 3: Verify User and Password

Check if `appuser` exists and has correct password:

```bash
# List users
gcloud sql users list --instance=harmoviajobs-db

# Reset password if needed
gcloud sql users set-password appuser \
  --instance=harmoviajobs-db \
  --password="HarmoviaJobs2024!"
```

### Step 4: Grant Permissions

Connect as `postgres` user and grant permissions:

```sql
-- Connect to database
\c harmoviajobs

-- Grant permissions
GRANT ALL PRIVILEGES ON DATABASE harmoviajobs TO appuser;
GRANT ALL ON SCHEMA public TO appuser;
GRANT USAGE ON SCHEMA public TO appuser;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO appuser;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO appuser;
```

### Step 5: Verify Tables Exist

```sql
-- List all tables
\dt

-- Should see: employers, users, jobs, etc.
```

### Step 6: Update Cloud Run Service

If you changed the password, update Cloud Run:

```bash
gcloud run services update harmoviajobs \
  --region=us-central1 \
  --set-env-vars "DATABASE_URL=postgresql://appuser:NEW_PASSWORD@/harmoviajobs?host=/cloudsql/harmoviajobs:us-central1:harmoviajobs-db"
```

### Step 7: Check Logs Again

```bash
gcloud logging read "resource.type=cloud_run_revision AND resource.labels.service_name=harmoviajobs" \
  --limit=20 \
  --format="table(timestamp,severity,textPayload)"
```

## Quick Fix Checklist

- [ ] Database `harmoviajobs` exists
- [ ] Schema is deployed (all tables exist)
- [ ] User `appuser` exists
- [ ] Password is correct: `HarmoviaJobs2024!`
- [ ] User has permissions on database
- [ ] Cloud Run DATABASE_URL is correct
- [ ] Cloud SQL instance is running

## Test After Fix

1. Try registration again: https://harmoviajobs-598229016670.us-central1.run.app/employer/register
2. Check logs for any new errors
3. Verify data was inserted: `SELECT COUNT(*) FROM employers;`

## Alternative: Use postgres User

If `appuser` continues to have issues, you can temporarily use `postgres` user:

```bash
gcloud run services update harmoviajobs \
  --region=us-central1 \
  --set-env-vars "DATABASE_URL=postgresql://postgres:Test1234@/harmoviajobs?host=/cloudsql/harmoviajobs:us-central1:harmoviajobs-db"
```

**Note:** This is less secure for production. Use `appuser` for production.

