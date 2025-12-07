# Fix: [Errno 11001] getaddrinfo failed in pgAdmin

## ✅ Verified Working Settings

The proxy is running and port 5433 is listening. Use these **EXACT** settings in pgAdmin:

### Connection Settings

**General Tab:**
- Name: `HarmoviaJobs Cloud SQL` (or any name you prefer)

**Connection Tab:**
- **Host name/address:** `localhost` ⚠️ **MUST be lowercase, no spaces**
- **Port:** `5433` ⚠️ **NOT 5432**
- **Maintenance database:** `harmoviajobs`
- **Username:** `postgres`
- **Password:** `HarmoviaJobs2024!`

**Advanced Tab:**
- Leave default (empty)

**SSL Tab:**
- SSL mode: `Prefer` or `Allow`

## ❌ Common Mistakes

1. **Using `127.0.0.1` instead of `localhost`**
   - Some systems have DNS issues with 127.0.0.1
   - Always use `localhost`

2. **Using port `5432` instead of `5433`**
   - Port 5432 is your local PostgreSQL
   - Port 5433 is the Cloud SQL Proxy

3. **Using the connection name as hostname**
   - ❌ `harmoviajobs:us-central1:harmoviajobs-db`
   - ✅ `localhost`

4. **Extra spaces or typos**
   - Make sure `localhost` has no spaces before/after
   - Case-sensitive in some configurations

## 🔧 Step-by-Step Fix

1. **Delete the existing server connection** (if you have one)
   - Right-click the server → Delete

2. **Create a new server connection**
   - Right-click "Servers" → Create → Server

3. **Enter settings carefully**
   - Type `localhost` exactly (copy-paste to avoid typos)
   - Type `5433` for port
   - Double-check all fields

4. **Click Save**

5. **If it still fails:**
   - Check the Cloud SQL Proxy window
   - Look for "Ready for new connections" message
   - If you see errors, restart the proxy: `.\start-cloud-sql-proxy.ps1`

## 🧪 Test Connection

Before connecting in pgAdmin, verify the proxy is working:

```powershell
# Test if port is listening
netstat -ano | Select-String ":5433.*LISTENING"

# Should show:
# TCP    0.0.0.0:5433           0.0.0.0:0              LISTENING
```

## 📋 Quick Checklist

- [ ] Cloud SQL Proxy is running (check proxy window)
- [ ] Port 5433 is listening (verified above)
- [ ] Using `localhost` (not 127.0.0.1)
- [ ] Using port `5433` (not 5432)
- [ ] No typos in hostname
- [ ] Created a NEW server connection (not editing old one)

## 💡 Alternative: Try 127.0.0.1 with IPv4

If `localhost` still doesn't work, try:
- Host: `127.0.0.1`
- Port: `5433`

But `localhost` should work and is preferred.


