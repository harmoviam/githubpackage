# Quick SQL Queries for Cloud SQL

Common queries to check your database status.

## Check Users Table Count

```sql
-- Simple count
SELECT COUNT(*) FROM users;

-- Count with label
SELECT COUNT(*) as total_users FROM users;

-- Count with details
SELECT 
    COUNT(*) as total_users,
    COUNT(CASE WHEN role = 'jobseeker' THEN 1 END) as jobseekers,
    COUNT(CASE WHEN role = 'admin' THEN 1 END) as admins
FROM users;
```

## Check All Tables

```sql
-- List all tables
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public'
ORDER BY table_name;

-- Count records in each table
SELECT 
    'users' as table_name, COUNT(*) as record_count FROM users
UNION ALL
SELECT 'employers', COUNT(*) FROM employers
UNION ALL
SELECT 'jobs', COUNT(*) FROM jobs
UNION ALL
SELECT 'job_applications', COUNT(*) FROM job_applications
UNION ALL
SELECT 'courses', COUNT(*) FROM courses;
```

## Check Specific User Details

```sql
-- List all users (without passwords)
SELECT id, full_name, email, role, created_at 
FROM users 
ORDER BY created_at DESC;

-- Count users by role
SELECT role, COUNT(*) as count 
FROM users 
GROUP BY role;
```

## Check Jobs

```sql
-- Count jobs
SELECT COUNT(*) FROM jobs;

-- Count active jobs
SELECT COUNT(*) FROM jobs WHERE status = 'active';

-- Jobs by category
SELECT category, COUNT(*) as count 
FROM jobs 
GROUP BY category;
```

## Check Applications

```sql
-- Count applications
SELECT COUNT(*) FROM job_applications;

-- Applications by status
SELECT status, COUNT(*) as count 
FROM job_applications 
GROUP BY status;
```

## Database Info

```sql
-- Current database and user
SELECT current_database(), current_user, version();

-- Database size
SELECT pg_size_pretty(pg_database_size('harmoviajobs'));

-- Table sizes
SELECT 
    schemaname,
    tablename,
    pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) AS size
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;
```

## How to Run These Queries

### Method 1: Cloud Shell (Recommended)
1. Open: https://shell.cloud.google.com
2. Connect: `gcloud sql connect harmoviajobs-db --user=postgres`
3. Connect to database: `\c harmoviajobs`
4. Run any query above

### Method 2: GCP Console
1. Go to: https://console.cloud.google.com/sql/instances/harmoviajobs-db
2. Click "Databases" → "harmoviajobs" → "Query"
3. Paste and run query

### Method 3: Via Proxy (If Working)
```powershell
$env:PGPASSWORD = "Test1234"
psql -h 127.0.0.1 -p 5433 -U postgres -d harmoviajobs -c "SELECT COUNT(*) FROM users;"
```

