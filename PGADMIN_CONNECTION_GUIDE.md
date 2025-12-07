# Connecting pgAdmin to Cloud SQL Database

This guide will help you connect pgAdmin to your Google Cloud SQL PostgreSQL database.

## Prerequisites

1. **pgAdmin installed** on your local machine
2. **Google Cloud SDK** authenticated (`gcloud auth login`)
3. **Cloud SQL Proxy** downloaded

## Method 1: Using Cloud SQL Proxy (Recommended)

### Step 1: Download Cloud SQL Proxy

**Windows:**
```powershell
# Download Cloud SQL Proxy
$proxyUrl = "https://github.com/GoogleCloudPlatform/cloud-sql-proxy/releases/download/v2.8.0/cloud-sql-proxy.x64.exe"
Invoke-WebRequest -Uri $proxyUrl -OutFile "$env:USERPROFILE\cloud-sql-proxy.exe"
```

Or download manually from:
https://github.com/GoogleCloudPlatform/cloud-sql-proxy/releases

### Step 2: Get Connection Name

```bash
gcloud sql instances describe harmoviajobs-db --format="value(connectionName)"
```

Output format: `PROJECT_ID:REGION:INSTANCE_NAME`

### Step 3: Start Cloud SQL Proxy

**Option A: Using the provided script**
```powershell
.\start-cloud-sql-proxy.ps1
```

**Option B: Manual start**
```powershell
# Get connection name
$connName = gcloud sql instances describe harmoviajobs-db --format="value(connectionName)"

# Start proxy (in a separate terminal/PowerShell window)
$env:USERPROFILE\cloud-sql-proxy.exe "$connName" --port 5432
```

The proxy will run in the foreground. Keep this window open.

### Step 4: Connect with pgAdmin

1. **Open pgAdmin**

2. **Create New Server:**
   - Right-click "Servers" → "Create" → "Server"

3. **General Tab:**
   - **Name**: `HarmoviaJobs Cloud SQL` (or any name you prefer)

4. **Connection Tab:**
   - **Host name/address**: `localhost`
   - **Port**: `5432`
   - **Maintenance database**: `harmoviajobs`
   - **Username**: `appuser`
   - **Password**: `HarmoviaJobs2024!`
   - ✅ **Save password** (optional)

5. **Click "Save"**

### Connection Details Summary

```
Host: localhost
Port: 5432
Database: harmoviajobs
Username: appuser
Password: HarmoviaJobs2024!
```

## Method 2: Direct Connection (If Public IP Enabled)

If you've enabled public IP on your Cloud SQL instance:

1. **Enable Public IP** (if not already):
   ```bash
   gcloud sql instances patch harmoviajobs-db --assign-ip
   ```

2. **Get Public IP:**
   ```bash
   gcloud sql instances describe harmoviajobs-db --format="value(ipAddresses[0].ipAddress)"
   ```

3. **Authorize your IP:**
   ```bash
   # Get your public IP
   $myIp = (Invoke-WebRequest -Uri "https://api.ipify.org" -UseBasicParsing).Content
   
   # Add authorized network
   gcloud sql instances patch harmoviajobs-db --authorized-networks=$myIp
   ```

4. **Connect in pgAdmin:**
   - Host: [Public IP from step 2]
   - Port: 5432
   - Database: harmoviajobs
   - Username: appuser
   - Password: HarmoviaJobs2024!

## Troubleshooting

### Cloud SQL Proxy Won't Start

**Error: "permission denied" or "access denied"**
- Make sure you're authenticated: `gcloud auth login`
- Check if port 5432 is already in use
- Try a different port: `--port 5433`

**Error: "instance not found"**
- Verify connection name is correct
- Check instance is running: `gcloud sql instances describe harmoviajobs-db`

### Connection Timeout in pgAdmin

- Make sure Cloud SQL Proxy is running
- Check firewall isn't blocking port 5432
- Verify you're using `localhost` (not 127.0.0.1 or the connection name)

### Authentication Failed

- Verify username: `appuser`
- Verify password: `HarmoviaJobs2024!`
- Check user exists: `gcloud sql users list --instance=harmoviajobs-db`

### Port Already in Use

If port 5432 is already in use (maybe by local PostgreSQL):

```powershell
# Use a different port
$env:USERPROFILE\cloud-sql-proxy.exe "$connName" --port 5433
```

Then in pgAdmin, use port `5433` instead of `5432`.

## Quick Start Script

I've created `start-cloud-sql-proxy.ps1` for easy startup:

```powershell
.\start-cloud-sql-proxy.ps1
```

This will:
1. Get the connection name automatically
2. Start the proxy on port 5432
3. Keep it running until you press Ctrl+C

## Security Notes

- Cloud SQL Proxy uses secure authentication (no need to expose public IP)
- Connections are encrypted
- Only authenticated users can connect
- The proxy must stay running while using pgAdmin

## Alternative: Using psql Command Line

Once the proxy is running, you can also use `psql`:

```bash
psql -h localhost -p 5432 -U appuser -d harmoviajobs
```

Password: `HarmoviaJobs2024!`

