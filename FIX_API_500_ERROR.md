# Fix: 500 Internal Server Error on Jobseeker Registration

## Error Details
```
POST https://harmoviajobs-598229016670.us-central1.run.app/api/auth/jobseeker/register
500 (Internal Server Error)
```

## Root Cause
**The `users` table doesn't exist in the database!**

When the API tries to insert a new user, it fails because:
```sql
INSERT INTO users (full_name, email, password, phone, role)
VALUES (...)
```
This query fails with: `relation "users" does not exist`

## Solution: Deploy Database Schema

The database `harmoviajobs` exists but is **empty** - no tables have been created.

### ⚡ Quick Fix (5 Minutes)

#### Step 1: Open Cloud Shell
Go to: https://shell.cloud.google.com

#### Step 2: Upload Schema File
1. Click the three-dot menu (⋮) in Cloud Shell
2. Select **"Upload file"**
3. Upload: `server/db/schema.sql`

**OR** create it manually:
```bash
# In Cloud Shell, create the file
nano schema.sql
# Copy-paste the entire content from server/db/schema.sql
# Save: Ctrl+X, then Y, then Enter
```

#### Step 3: Connect to Database
```bash
gcloud sql connect harmoviajobs-db --user=postgres
```
Enter password: `Test1234` (or your password)

#### Step 4: Deploy Schema
```sql
-- Connect to harmoviajobs database
\c harmoviajobs

-- Run the schema file (creates ALL tables)
\i schema.sql
```

You should see output like:
```
CREATE EXTENSION
CREATE TABLE
CREATE TABLE
...
```

#### Step 5: Grant Permissions
```sql
-- Grant all permissions to appuser
GRANT ALL PRIVILEGES ON DATABASE harmoviajobs TO appuser;
GRANT ALL ON SCHEMA public TO appuser;
GRANT USAGE ON SCHEMA public TO appuser;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO appuser;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO appuser;
```

#### Step 6: Verify Tables Created
```sql
-- List all tables
\dt

-- Should show:
-- users          <-- This is what we need!
-- employers
-- jobs
-- job_applications
-- courses
-- etc.
```

#### Step 7: Exit
```sql
\q
```

## Verify Fix

After deploying schema:

1. **Try Registration Again**
   - Go to: https://harmoviajobs-598229016670.us-central1.run.app/jobseeker/register
   - Fill out the form
   - Click "Register"
   - Should work now! ✅

2. **Check Database**
   ```sql
   -- In Cloud Shell, connect again
   gcloud sql connect harmoviajobs-db --user=postgres
   \c harmoviajobs
   
   -- Check if users table has data
   SELECT COUNT(*) FROM users;
   ```

## What the Schema Creates

The `server/db/schema.sql` file creates:

### Required for Registration
- ✅ **`users`** table - For jobseeker registration (THIS IS WHAT'S MISSING!)
- ✅ **`employers`** table - For employer registration

### Other Tables
- `jobs` - Job postings
- `job_applications` - Applications
- `saved_jobs` - Saved jobs
- `courses` - Online courses
- `course_modules`, `course_lessons` - Course content
- `course_enrollments` - Enrollments
- `user_skills`, `user_experience`, `user_education` - User profiles
- `password_reset_tokens` - Password reset
- All indexes for performance

## API Endpoint Details

The failing endpoint is:
- **URL**: `/api/auth/jobseeker/register`
- **Method**: POST
- **Backend**: `server/routes/auth.js` → `router.post('/jobseeker/register')`
- **Database Query**: `INSERT INTO users (...)`

This query fails because the `users` table doesn't exist.

## Troubleshooting

### Error: "permission denied"
Make sure you granted permissions to `appuser` (Step 5).

### Error: "relation already exists"
Tables already exist. That's fine - the schema uses `CREATE TABLE IF NOT EXISTS`.

### Still Getting 500 Error After Schema Deployment?

1. **Check Cloud Run Logs**
   ```bash
   gcloud logging read "resource.type=cloud_run_revision AND resource.labels.service_name=harmoviajobs" \
     --limit=20 \
     --format="table(timestamp,severity,textPayload)"
   ```

2. **Verify appuser Password**
   ```bash
   gcloud sql users set-password appuser \
     --instance=harmoviajobs-db \
     --password="HarmoviaJobs2024!"
   ```

3. **Update Cloud Run (if password changed)**
   ```bash
   gcloud run services update harmoviajobs \
     --region=us-central1 \
     --set-env-vars "DATABASE_URL=postgresql://appuser:HarmoviaJobs2024!@/harmoviajobs?host=/cloudsql/harmoviajobs:us-central1:harmoviajobs-db"
   ```

4. **Restart Cloud Run Service**
   ```bash
   gcloud run services update harmoviajobs \
     --region=us-central1 \
     --no-traffic
   gcloud run services update harmoviajobs \
     --region=us-central1 \
     --to-latest
   ```

## Schema File Location

- **Local Path**: `D:\Emailmarketing\FormJobSeeker\server\db\schema.sql`
- **In Repository**: `server/db/schema.sql`

## After Deployment

Once schema is deployed:
- ✅ Jobseeker registration will work
- ✅ Employer registration will work  
- ✅ All API endpoints will work
- ✅ Database is ready for production use

**This is a ONE-TIME setup. After this, registration will work!**

