# How to Run setup-db-permissions.sql

## Method 1: Using pgAdmin (Recommended)

### Step 1: Start Cloud SQL Proxy
```powershell
.\start-cloud-sql-proxy.ps1
```
Keep this window open!

### Step 2: Connect to Database in pgAdmin

1. **Connect as 'postgres' user:**
   - Host: `localhost`
   - Port: `5433` (or the port shown by the proxy)
   - Database: `harmoviajobs`
   - Username: `postgres`
   - Password: `HarmoviaJobs2024!`

2. **Once connected:**
   - Right-click on `harmoviajobs` database
   - Select "Query Tool"

3. **Run the SQL commands:**
   Copy and paste these commands into Query Tool:

```sql
GRANT ALL PRIVILEGES ON DATABASE harmoviajobs TO appuser;
\c harmoviajobs
GRANT ALL ON SCHEMA public TO appuser;
GRANT USAGE ON SCHEMA public TO appuser;
```

4. **Execute** (F5 or click Execute)

### Step 3: Verify

Run this to check permissions:
```sql
\du appuser
```

## Method 2: Using psql (if installed)

1. Start Cloud SQL Proxy:
```powershell
.\start-cloud-sql-proxy.ps1
```

2. In another terminal:
```bash
psql -h localhost -p 5433 -U postgres -d harmoviajobs -f setup-db-permissions.sql
```

Password: `HarmoviaJobs2024!`

## Method 3: Manual SQL Commands

If you prefer to run commands one by one in pgAdmin:

1. Connect as `postgres` user
2. Open Query Tool
3. Run each command:

```sql
-- Grant database privileges
GRANT ALL PRIVILEGES ON DATABASE harmoviajobs TO appuser;

-- Connect to database (in Query Tool, just select harmoviajobs database)
-- Then run:
GRANT ALL ON SCHEMA public TO appuser;
GRANT USAGE ON SCHEMA public TO appuser;
```

## After Running

Once permissions are granted, you can connect with `appuser`:
- Username: `appuser`
- Password: `HarmoviaJobs2024!`
- Host: `localhost`
- Port: `5433`
- Database: `harmoviajobs`

