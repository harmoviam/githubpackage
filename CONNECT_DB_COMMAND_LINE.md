# Connect to GCP PostgreSQL from Command Prompt

This guide shows you how to connect to your Cloud SQL PostgreSQL database using the command line (`psql`).

## Prerequisites

1. **Cloud SQL Proxy must be running**
   - Run: `.\start-cloud-sql-proxy.ps1`
   - Verify: `.\check-proxy-status.ps1`

2. **PostgreSQL client (`psql`) must be installed**

## Installation Options

### Option 1: Install PostgreSQL (Recommended)
1. Download from: https://www.postgresql.org/download/windows/
2. During installation, make sure to install "Command Line Tools"
3. `psql` will be added to your PATH

### Option 2: Use pgAdmin's Bundled psql
If you have pgAdmin installed, `psql` might be at:
```
C:\Program Files\pgAdmin 4\runtime\psql.exe
```

Add it to your PATH or use the full path.

## Quick Connection Methods

### Method 1: Use the Script (Easiest)
```powershell
.\connect-db-cmd.ps1
```

This script:
- Checks if `psql` is installed
- Verifies the proxy is running
- Connects automatically with correct credentials

### Method 2: Manual Connection

**Step 1: Set password as environment variable**
```powershell
$env:PGPASSWORD = "HarmoviaJobs2024!"
```

**Step 2: Connect using psql**
```powershell
psql -h localhost -p 5433 -U postgres -d harmoviajobs
```

**Step 3: Clear password (optional)**
```powershell
$env:PGPASSWORD = $null
```

### Method 3: Connection String
```powershell
psql "postgresql://postgres:HarmoviaJobs2024!@localhost:5433/harmoviajobs"
```

## Connection Parameters

- **Host:** `localhost` (not 127.0.0.1)
- **Port:** `5433` (not 5432)
- **Database:** `harmoviajobs`
- **Username:** `postgres`
- **Password:** `HarmoviaJobs2024!`

## Common psql Commands

Once connected, you can use standard PostgreSQL commands:

```sql
-- List all databases
\l

-- List all tables
\dt

-- Describe a table
\d table_name

-- Run a SQL file
\i path/to/file.sql

-- Show current database
SELECT current_database();

-- Exit
\q
```

## Troubleshooting

### Error: "psql: command not found"
- Install PostgreSQL client tools (see Installation Options above)
- Or add pgAdmin's psql to your PATH

### Error: "connection to server at localhost, port 5433 failed"
- Make sure Cloud SQL Proxy is running: `.\check-proxy-status.ps1`
- Start proxy if needed: `.\start-cloud-sql-proxy.ps1`

### Error: "password authentication failed"
- Verify password: `HarmoviaJobs2024!`
- Check username: `postgres`

### Error: "database does not exist"
- Verify database name: `harmoviajobs`
- List databases: `psql -h localhost -p 5433 -U postgres -l`

## Example: Running SQL Scripts

```powershell
# Set password
$env:PGPASSWORD = "HarmoviaJobs2024!"

# Run a SQL file
psql -h localhost -p 5433 -U postgres -d harmoviajobs -f setup-db-permissions.sql

# Or connect and run commands interactively
psql -h localhost -p 5433 -U postgres -d harmoviajobs
```

## Example: Quick Query

```powershell
$env:PGPASSWORD = "HarmoviaJobs2024!"
psql -h localhost -p 5433 -U postgres -d harmoviajobs -c "SELECT COUNT(*) FROM users;"
```

## Security Note

After using `$env:PGPASSWORD`, clear it:
```powershell
$env:PGPASSWORD = $null
```

Or use a `.pgpass` file for better security (see PostgreSQL documentation).

