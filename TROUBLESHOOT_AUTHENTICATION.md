# Troubleshooting Cloud SQL Authentication Issues

## Current Problem
Password authentication is failing for both `postgres` and `appuser` users, even though:
- ✅ Cloud SQL Proxy is running
- ✅ Port 5433 is listening
- ✅ Passwords have been reset multiple times
- ✅ gcloud authentication is working

## Possible Causes

### 1. Proxy Not Actually Connecting to Cloud SQL
The proxy might be listening on the port but not successfully connecting to Cloud SQL.

**Check:**
- Look at the Cloud SQL Proxy window
- Should see "Ready for new connections" message
- Should see connection attempts when you try to connect
- Look for any ERROR messages

### 2. Wrong Instance or Connection Name
The proxy might be connecting to the wrong instance.

**Verify:**
```powershell
gcloud sql instances describe harmoviajobs-db --format="value(connectionName)"
```
Should output: `harmoviajobs:us-central1:harmoviajobs-db`

### 3. Authentication Method Issue
Cloud SQL might be using a different authentication method.

**Check in Cloud SQL Console:**
1. Go to: https://console.cloud.google.com/sql/instances/harmoviajobs-db
2. Check "Users" tab
3. Verify users exist and have passwords set
4. Check if there are any authentication restrictions

### 4. Network/Firewall Issues
The proxy might not be able to reach Cloud SQL.

**Check:**
- Is the Cloud SQL instance in the same project?
- Are there any firewall rules blocking the connection?
- Check Cloud SQL instance logs in GCP Console

## Solutions to Try

### Solution 1: Verify Proxy Connection
Check the proxy window output. It should show:
```
Ready for new connections on 127.0.0.1:5433
```

If you see errors, note them down.

### Solution 2: Use Cloud SQL Console to Reset Password
1. Go to: https://console.cloud.google.com/sql/instances/harmoviajobs-db/users
2. Click on `postgres` user
3. Click "Reset Password"
4. Set a new password
5. Try connecting again

### Solution 3: Check Cloud SQL Instance Settings
1. Go to: https://console.cloud.google.com/sql/instances/harmoviajobs-db
2. Check "Connections" tab
3. Verify "Private IP" or "Public IP" settings
4. Check "Authorized networks" if using public IP

### Solution 4: Try Direct Connection (If Public IP Enabled)
If your instance has a public IP:

```powershell
# Get public IP
$publicIp = gcloud sql instances describe harmoviajobs-db --format="value(ipAddresses[0].ipAddress)"

# Connect directly (bypassing proxy)
psql -h $publicIp -p 5432 -U postgres -d harmoviajobs
```

### Solution 5: Check Proxy Logs
The proxy window should show detailed logs. Look for:
- Connection attempts
- Authentication errors
- Network errors
- Any ERROR or FATAL messages

### Solution 6: Verify User Exists and Has Password
```powershell
# List users
gcloud sql users list --instance=harmoviajobs-db

# Reset password
gcloud sql users set-password postgres --instance=harmoviajobs-db --password="YourPassword"
```

## What to Check in Proxy Window

When you try to connect, the proxy window should show something like:
```
2025/12/07 00:00:00 New connection for "harmoviajobs:us-central1:harmoviajobs-db"
```

If you see errors instead, that's the key to solving this.

## Next Steps

1. **Check the proxy window** - This is the most important step
2. **Note any error messages** - Share them so we can diagnose
3. **Try resetting password in Cloud SQL Console** - Sometimes the web UI works better
4. **Check Cloud SQL instance logs** - In GCP Console, check for authentication failures

## Alternative: Use pgAdmin

If command line isn't working, try pgAdmin:
- Host: `localhost` or `127.0.0.1`
- Port: `5433`
- Database: `harmoviajobs`
- Username: `postgres`
- Password: `Test1234` (or whatever you set)

pgAdmin sometimes provides better error messages.

