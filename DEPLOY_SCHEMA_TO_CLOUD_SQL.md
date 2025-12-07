# Deploy Database Schema to Cloud SQL

This guide shows you how to deploy the `server/db/schema.sql` file to your Cloud SQL instance.

## Prerequisites

- ✅ Cloud SQL instance `harmoviajobs-db` is running
- ✅ You have access to GCP Console
- ✅ Schema file exists at `server/db/schema.sql`

## Method 1: Using Cloud Shell (Recommended - Easiest)

This is the most reliable method and bypasses proxy authentication issues.

### Step 1: Open Cloud Shell

1. Go to: https://console.cloud.google.com
2. Click the **Cloud Shell** icon (terminal icon) in the top right
3. Wait for it to open

### Step 2: Upload Schema File

**Option A: Upload via Cloud Shell UI**
1. In Cloud Shell, click the three-dot menu (⋮)
2. Select **"Upload file"**
3. Upload `server/db/schema.sql`
4. It will be saved in your home directory

**Option B: Copy-paste content**
1. Open `server/db/schema.sql` in a text editor
2. Copy all content
3. In Cloud Shell, create the file:
   ```bash
   nano schema.sql
   ```
4. Paste the content
5. Save: `Ctrl+X`, then `Y`, then `Enter`

### Step 3: Connect to Database

```bash
# Connect to Cloud SQL instance
gcloud sql connect harmoviajobs-db --user=postgres
```

Enter password when prompted: `Test1234` (or whatever you set)

### Step 4: Create Database (If Not Exists)

```sql
-- Check if database exists
\l

-- If harmoviajobs doesn't exist, create it
CREATE DATABASE harmoviajobs;

-- Connect to the database
\c harmoviajobs
```

### Step 5: Run Schema

```sql
-- Run the schema file
\i schema.sql
```

Or if the file is in a different location:
```sql
\i /path/to/schema.sql
```

### Step 6: Verify Tables Created

```sql
-- List all tables
\dt

-- Check specific table
\d users
\d employers
\d jobs
```

## Method 2: Using Cloud SQL Console Query Interface

If your Cloud SQL instance has a built-in query interface:

1. Go to: https://console.cloud.google.com/sql/instances/harmoviajobs-db
2. Click **"Databases"** → Create database: `harmoviajobs`
3. Look for **"Query"** or **"SQL"** tab
4. Copy the entire content of `server/db/schema.sql`
5. Paste into the query editor
6. Click **"Run"**

## Method 3: Via Proxy (If Authentication Works)

If you've successfully connected via proxy:

```powershell
# Set password
$env:PGPASSWORD = "Test1234"

# Connect and run schema
psql -h 127.0.0.1 -p 5433 -U postgres -d harmoviajobs -f server\db\schema.sql

# Or connect interactively
psql -h 127.0.0.1 -p 5433 -U postgres -d harmoviajobs
```

Then in psql:
```sql
\i server/db/schema.sql
```

## Method 4: Using Node.js Script (If Proxy Works)

If you can connect via proxy, you can use the existing init script:

```powershell
# Set DATABASE_URL to use proxy
$env:DATABASE_URL = "postgresql://postgres:Test1234@127.0.0.1:5433/harmoviajobs"

# Run initialization
cd server
node db/init.js
```

## What Gets Created

The schema creates:

### Extensions
- `uuid-ossp` - For UUID generation

### Tables
- `users` - Job seeker accounts
- `employers` - Employer/company accounts
- `user_skills` - User skills
- `user_experience` - Work experience
- `user_education` - Education history
- `jobs` - Job postings
- `job_applications` - Job applications
- `saved_jobs` - Saved jobs by users
- `courses` - Online courses
- `course_modules` - Course modules
- `course_lessons` - Course lessons
- `course_enrollments` - User course enrollments
- `completed_lessons` - Completed lessons tracking
- `certificates` - Course completion certificates
- `password_reset_tokens` - Password reset functionality

### Indexes
- Email indexes on users and employers
- Foreign key indexes
- Category and status indexes for performance

## Verification

After deployment, verify tables were created:

```sql
-- List all tables
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public'
ORDER BY table_name;

-- Check a specific table structure
\d users
\d employers
\d jobs
```

## Troubleshooting

### Error: "database does not exist"
Create the database first:
```sql
CREATE DATABASE harmoviajobs;
```

### Error: "relation already exists"
Tables already exist. The schema uses `CREATE TABLE IF NOT EXISTS`, so it's safe to run again.

### Error: "permission denied"
Make sure you're connected as `postgres` user or a user with CREATE privileges.

### Error: "extension uuid-ossp does not exist"
Cloud SQL should have this extension. If not, you may need to enable it:
```sql
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
```

## Quick Deploy Script

Run the provided PowerShell script:
```powershell
.\deploy-schema-to-cloud-sql.ps1
```

This will show you all available methods and guide you through the process.

