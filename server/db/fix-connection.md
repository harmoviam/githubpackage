# Fix Database Connection Issues

## Common Issues and Solutions

### 1. Password Authentication Failed

**Problem:** The password in your DATABASE_URL is incorrect or not properly encoded.

**Solution:**
- Check your PostgreSQL password
- URL-encode special characters:
  - `@` → `%40`
  - `#` → `%23`
  - `$` → `%24`
  - `%` → `%25`
  - `&` → `%26`
  - `+` → `%2B`
  - `=` → `%3D`
  - `?` → `%3F`

**Example:**
```
# Wrong:
DATABASE_URL=postgresql://postgres:Master@098@localhost:5432/harmoviajobs

# Correct:
DATABASE_URL=postgresql://postgres:Master%40098@localhost:5432/harmoviajobs
```

### 2. Database Doesn't Exist

**Solution:** Create the database:
```sql
-- Connect to PostgreSQL
psql -U postgres

-- Create database
CREATE DATABASE harmoviajobs;

-- Exit
\q
```

Or using command line:
```bash
createdb -U postgres harmoviajobs
```

### 3. PostgreSQL Not Running

**Check service status:**
```powershell
Get-Service -Name postgresql*
```

**Start PostgreSQL:**
```powershell
Start-Service postgresql-x64-XX  # Replace XX with your version
```

Or using pg_ctl:
```bash
pg_ctl start -D "C:\Program Files\PostgreSQL\XX\data"
```

### 4. Test Connection Manually

Test with psql:
```bash
psql -U postgres -d harmoviajobs
```

If this works, your credentials are correct. Update the .env file accordingly.

### 5. Update .env File

Edit `server/.env` and update DATABASE_URL:

```env
DATABASE_URL=postgresql://username:password@localhost:5432/harmoviajobs
```

Replace:
- `username` - Your PostgreSQL username (usually `postgres`)
- `password` - Your PostgreSQL password (URL-encoded if needed)
- `localhost:5432` - Your PostgreSQL host and port
- `harmoviajobs` - Your database name

### 6. Alternative: Use Connection Object

If URL encoding is problematic, you can modify `config/database.js` to use connection object:

```javascript
const pool = new Pool({
  host: 'localhost',
  port: 5432,
  database: 'harmoviajobs',
  user: 'postgres',
  password: 'Master@098',  // No encoding needed
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
});
```

