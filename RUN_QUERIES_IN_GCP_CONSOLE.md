# How to Run SELECT Queries in GCP Console

This is a great way to verify your database connection and test queries without needing the proxy!

## Method 1: Using Cloud SQL Console (Easiest)

### Step 1: Navigate to Cloud SQL Instance
1. Go to: https://console.cloud.google.com/sql/instances
2. Click on your instance: `harmoviajobs-db`

### Step 2: Open Query Interface
1. In the left sidebar, click **"Databases"**
2. Click on the **"postgres"** database (or any database you want to query)
3. Look for a **"Query"** or **"SQL"** tab/button
4. OR go directly to: https://console.cloud.google.com/sql/instances/harmoviajobs-db/databases

### Step 3: Run Queries
- You'll see a SQL query editor
- Type your SELECT query, for example:
  ```sql
  SELECT current_database(), current_user;
  ```
- Click **"Run"** or press `Ctrl+Enter`

## Method 2: Using Cloud Shell (More Powerful)

### Step 1: Open Cloud Shell
1. Go to: https://console.cloud.google.com
2. Click the **Cloud Shell** icon (terminal icon) in the top right
3. Wait for it to open

### Step 2: Connect to Database
```bash
# Connect to your Cloud SQL instance
gcloud sql connect harmoviajobs-db --user=postgres
```

**Note:** This may have IPv6 issues on Windows, but works well in Cloud Shell.

### Step 3: Run Queries
Once connected, you can run SQL queries:
```sql
-- Check current database and user
SELECT current_database(), current_user;

-- List all databases
\l

-- List all tables
\dt

-- Run a SELECT query
SELECT * FROM information_schema.tables WHERE table_schema = 'public';

-- Exit
\q
```

## Method 3: Using Cloud SQL Admin API (Advanced)

### Via gcloud command:
```bash
# This doesn't directly run queries, but you can use it to connect
gcloud sql connect harmoviajobs-db --user=postgres
```

## Method 4: Using pgAdmin via Proxy (What We've Been Trying)

If the proxy authentication works, you can use pgAdmin:
1. Connect pgAdmin to `localhost:5433`
2. Right-click on database → **"Query Tool"**
3. Type your SELECT query
4. Click **"Execute"** (F5)

## Quick Test Queries

Once you're connected, try these queries:

```sql
-- Check current database and user
SELECT current_database(), current_user, version();

-- List all databases
SELECT datname FROM pg_database;

-- List all tables in public schema
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public';

-- Check if harmoviajobs database exists
SELECT datname FROM pg_database WHERE datname = 'harmoviajobs';

-- List all users
SELECT usename FROM pg_user;
```

## Troubleshooting

### If Query Interface Not Available
Some Cloud SQL instances don't have a built-in query interface. In that case:
- Use Cloud Shell (Method 2)
- Use pgAdmin with proxy (Method 4)
- Use command line with psql (what we've been trying)

### If Connection Fails in Cloud Shell
The `gcloud sql connect` command may have IPv6 issues. In that case:
- Use the Cloud SQL Console web interface if available
- Fix the proxy authentication issue we've been working on
- Use a different connection method

## Why This Helps

Running queries in GCP Console helps verify:
1. ✅ Database connection works
2. ✅ Authentication is working
3. ✅ Database and tables exist
4. ✅ You can read data

This bypasses the proxy authentication issues we've been having!

