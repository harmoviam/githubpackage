# Initialize Database Schema via Cloud Shell

## Quick Fix Steps

1. **Open Google Cloud Shell**
   - Go to: https://shell.cloud.google.com
   - Or click the Cloud Shell icon in GCP Console

2. **Upload the schema file**
   ```bash
   # In Cloud Shell, upload server/db/schema.sql
   # Or clone your repo if it's in a repository
   ```

3. **Connect to Cloud SQL**
   ```bash
   gcloud sql connect harmoviajobs-db --user=postgres --database=harmoviajobs
   ```
   Enter password when prompted (the postgres user password)

4. **Run the schema**
   ```sql
   -- In the psql prompt, run:
   \i schema.sql
   
   -- Or if you uploaded it with a different name:
   \i server/db/schema.sql
   ```

5. **Grant permissions to appuser**
   ```sql
   GRANT ALL PRIVILEGES ON DATABASE harmoviajobs TO appuser;
   GRANT ALL ON SCHEMA public TO appuser;
   GRANT USAGE ON SCHEMA public TO appuser;
   GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO appuser;
   GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO appuser;
   ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO appuser;
   ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO appuser;
   ```

6. **Verify tables were created**
   ```sql
   \dt
   ```
   You should see: users, employers, jobs, courses, etc.

7. **Exit**
   ```sql
   \q
   ```

## Alternative: Use Cloud SQL Proxy

If Cloud Shell doesn't work, use Cloud SQL Proxy locally:

1. **Download Cloud SQL Proxy**
   ```bash
   # Windows PowerShell
   Invoke-WebRequest -Uri "https://storage.googleapis.com/cloud-sql-connectors/cloud-sql-proxy/v2.8.0/cloud-sql-proxy.windows.amd64.exe" -OutFile "cloud-sql-proxy.exe"
   ```

2. **Run the proxy**
   ```bash
   .\cloud-sql-proxy.exe harmoviajobs:us-central1:harmoviajobs-db
   ```

3. **In another terminal, initialize database**
   ```bash
   cd server
   $env:DATABASE_URL="postgresql://appuser:HarmoviaJobs2024!@localhost:5432/harmoviajobs"
   node db/init.js
   ```

## Verify It Works

After initialization, try registering again:
- https://harmoviajobs-598229016670.us-central1.run.app/jobseeker/register

The password authentication issue should be fixed, and if tables exist, registration should work!

