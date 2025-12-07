# How to Check Users in Database

This guide shows you multiple ways to check the list of users in your HarmoviaJobs database.

## Method 1: Using Node.js Script (Easiest - Local)

If you have `DATABASE_URL` configured in `server/.env`, you can use the Node.js script:

```bash
cd server
npm run db:check-users
```

Or directly:
```bash
node server/db/check-users.js
```

**Requirements:**
- `DATABASE_URL` must be set in `server/.env`
- If using Cloud SQL Proxy, make sure it's running
- If using direct connection, ensure network access is configured

## Method 2: Using Google Cloud Shell (Recommended for Cloud SQL)

1. Open [Google Cloud Shell](https://shell.cloud.google.com)

2. Connect to your Cloud SQL instance:
```bash
gcloud sql connect harmoviajobs-db --user=postgres --database=harmoviajobs
```

3. Once connected, run these SQL queries:

```sql
-- Check all job seekers
SELECT 
  id,
  full_name,
  email,
  phone,
  role,
  created_at
FROM users
ORDER BY created_at DESC;

-- Check all employers
SELECT 
  id,
  company_name,
  email,
  phone,
  role,
  created_at
FROM employers
ORDER BY created_at DESC;

-- Get counts
SELECT 
  (SELECT COUNT(*) FROM users) as total_users,
  (SELECT COUNT(*) FROM employers) as total_employers;

-- Get detailed user info with skills
SELECT 
  u.id,
  u.full_name,
  u.email,
  u.phone,
  u.role,
  u.created_at,
  COUNT(DISTINCT us.skill) as skill_count
FROM users u
LEFT JOIN user_skills us ON u.id = us.user_id
GROUP BY u.id, u.full_name, u.email, u.phone, u.role, u.created_at
ORDER BY u.created_at DESC;
```

4. Exit psql:
```sql
\q
```

## Method 3: Using Cloud SQL Proxy (Local)

1. Start Cloud SQL Proxy (if not already running):
```powershell
.\start-cloud-sql-proxy.ps1
```

2. Set DATABASE_URL to use localhost:
```powershell
$env:DATABASE_URL = "postgresql://appuser:HarmoviaJobs2024!@localhost:5432/harmoviajobs"
```

3. Run the check script:
```bash
cd server
npm run db:check-users
```

## Method 4: Using psql Directly (If Installed)

If you have PostgreSQL client (`psql`) installed locally:

```bash
# With Cloud SQL Proxy running
psql "postgresql://appuser:HarmoviaJobs2024!@localhost:5432/harmoviajobs"

# Then run SQL queries
SELECT * FROM users;
SELECT * FROM employers;
\q
```

## Method 5: Check via API (If Endpoint Exists)

You can also check users via the API if there's an admin endpoint:

```bash
# Example (if endpoint exists)
curl https://harmoviajobs-598229016670.us-central1.run.app/api/users
```

## Quick SQL Queries Reference

### Basic User List
```sql
SELECT id, full_name, email, role, created_at FROM users;
```

### User Count by Role
```sql
SELECT role, COUNT(*) as count FROM users GROUP BY role;
```

### Recent Users (Last 10)
```sql
SELECT * FROM users ORDER BY created_at DESC LIMIT 10;
```

### Users with Skills
```sql
SELECT 
  u.full_name,
  u.email,
  STRING_AGG(us.skill, ', ') as skills
FROM users u
LEFT JOIN user_skills us ON u.id = us.user_id
GROUP BY u.id, u.full_name, u.email;
```

### Check if Tables Exist
```sql
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name IN ('users', 'employers');
```

## Troubleshooting

### Error: "relation 'users' does not exist"
- The database schema hasn't been initialized
- Run: `cd server && npm run db:init`
- Or initialize via Cloud Shell (see `DEPLOY_SCHEMA_TO_CLOUD_SQL.md`)

### Error: "password authentication failed"
- Check that `DATABASE_URL` matches the Cloud SQL user password
- Verify the password in Cloud SQL Console
- Reset password if needed: `gcloud sql users set-password appuser --instance=harmoviajobs-db --password=HarmoviaJobs2024!`

### Error: "could not connect to server"
- If using Cloud SQL Proxy, make sure it's running
- Check that the proxy is connected to the correct instance
- Verify network connectivity

## Example Output

When you run `npm run db:check-users`, you should see:

```
🔍 Checking users in database...

✅ Found 3 user(s) in database:

1. John Doe
   Email: john@example.com
   Phone: +1234567890
   Role: jobseeker
   Created: 2024-01-15 10:30:00
   ID: 550e8400-e29b-41d4-a716-446655440000

2. Jane Smith
   Email: jane@example.com
   Phone: +1234567891
   Role: jobseeker
   Created: 2024-01-16 11:20:00
   ID: 550e8400-e29b-41d4-a716-446655440001

✅ Found 1 employer(s) in database:

1. Tech Corp
   Email: hr@techcorp.com
   Phone: +1234567892
   Role: employer
   Created: 2024-01-17 09:15:00
   ID: 550e8400-e29b-41d4-a716-446655440002

📊 Summary:
   Total Users: 3
   Total Employers: 1

✅ Check complete!
```

