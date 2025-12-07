# ⚠️ URGENT: Deploy Database Schema to Fix Errors

## Current Errors
- ❌ https://harmoviajobs-598229016670.us-central1.run.app/jobseeker/register
- ❌ https://harmoviajobs-598229016670.us-central1.run.app/employer/register

## Root Cause
**The database schema (tables) has NOT been deployed yet!**

The database `harmoviajobs` exists, but it's empty - no tables have been created.

## Required Tables
- `users` - For jobseeker registration
- `employers` - For employer registration
- `jobs` - For job postings
- `job_applications` - For applications
- And 10+ more tables

## ⚡ QUICK FIX (5 Minutes)

### Method 1: Cloud Shell (Easiest - Recommended)

1. **Open Cloud Shell**
   - Go to: https://shell.cloud.google.com
   - Wait for it to load

2. **Upload Schema File**
   - Click the three-dot menu (⋮) in Cloud Shell
   - Select **"Upload file"**
   - Upload: `server/db/schema.sql`
   - OR copy-paste the file content into a new file:
     ```bash
     nano schema.sql
     # Paste content, then Ctrl+X, Y, Enter
     ```

3. **Connect to Database**
   ```bash
   gcloud sql connect harmoviajobs-db --user=postgres
   ```
   Enter password when prompted: `Test1234` (or your password)

4. **Deploy Schema**
   ```sql
   -- Connect to harmoviajobs database
   \c harmoviajobs
   
   -- Run the schema file
   \i schema.sql
   ```

5. **Grant Permissions to appuser**
   ```sql
   GRANT ALL PRIVILEGES ON DATABASE harmoviajobs TO appuser;
   GRANT ALL ON SCHEMA public TO appuser;
   GRANT USAGE ON SCHEMA public TO appuser;
   GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO appuser;
   GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO appuser;
   ```

6. **Verify Tables Created**
   ```sql
   -- List all tables
   \dt
   
   -- Should show:
   -- users
   -- employers
   -- jobs
   -- job_applications
   -- courses
   -- etc.
   ```

7. **Exit**
   ```sql
   \q
   ```

### Method 2: Using gcloud (Alternative)

If Cloud Shell doesn't work, you can use gcloud to import:

```bash
# First, you need to upload schema.sql to Cloud Storage
# Then import it (this is more complex, use Method 1 instead)
```

## Verify It's Fixed

After deploying schema:

1. **Test Jobseeker Registration**
   - Go to: https://harmoviajobs-598229016670.us-central1.run.app/jobseeker/register
   - Should work now! ✅

2. **Test Employer Registration**
   - Go to: https://harmoviajobs-598229016670.us-central1.run.app/employer/register
   - Should work now! ✅

3. **Check Tables in Database**
   ```sql
   SELECT table_name 
   FROM information_schema.tables 
   WHERE table_schema = 'public'
   ORDER BY table_name;
   ```

## What the Schema Creates

The `server/db/schema.sql` file creates:

### Extensions
- `uuid-ossp` - For UUID generation

### Core Tables
- ✅ `users` - Job seeker accounts (REQUIRED for jobseeker/register)
- ✅ `employers` - Employer accounts (REQUIRED for employer/register)
- ✅ `jobs` - Job postings
- ✅ `job_applications` - Applications
- ✅ `saved_jobs` - Saved jobs

### Course Tables
- ✅ `courses` - Online courses
- ✅ `course_modules` - Course modules
- ✅ `course_lessons` - Course lessons
- ✅ `course_enrollments` - Enrollments
- ✅ `completed_lessons` - Progress tracking
- ✅ `certificates` - Certificates

### Profile Tables
- ✅ `user_skills` - User skills
- ✅ `user_experience` - Work experience
- ✅ `user_education` - Education

### Other
- ✅ `password_reset_tokens` - Password reset

### Indexes
- All necessary indexes for performance

## Troubleshooting

### Error: "permission denied"
Make sure you're connected as `postgres` user and granted permissions to `appuser`.

### Error: "relation already exists"
Tables already exist. That's fine - the schema uses `CREATE TABLE IF NOT EXISTS`.

### Error: "database does not exist"
The database exists (we verified), but if you see this:
```sql
CREATE DATABASE harmoviajobs;
```

### Still Getting Errors After Schema Deployment?

1. **Check Cloud Run Logs**
   ```bash
   gcloud logging read "resource.type=cloud_run_revision AND resource.labels.service_name=harmoviajobs" \
     --limit=20 \
     --format="table(timestamp,severity,textPayload)"
   ```

2. **Verify Password**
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

## Schema File Location

The schema file is at:
- **Local**: `D:\Emailmarketing\FormJobSeeker\server\db\schema.sql`
- **In repo**: `server/db/schema.sql`

## After Deployment

Once schema is deployed:
- ✅ Jobseeker registration will work
- ✅ Employer registration will work
- ✅ All other features will work
- ✅ Database is ready for production use

**This is a ONE-TIME setup. After this, your app will work!**

