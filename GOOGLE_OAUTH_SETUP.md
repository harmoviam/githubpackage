# Google OAuth Setup Guide

This guide will help you set up Google Sign-In for the HarmoviaJobs application.

## Prerequisites

- A Google Cloud Platform (GCP) account
- Access to Google Cloud Console
- Your application deployed or running locally

## Step 1: Create Google OAuth Credentials

1. **Go to Google Cloud Console**
   - Visit: https://console.cloud.google.com/
   - Select or create a project

2. **Enable Google+ API**
   - Navigate to "APIs & Services" > "Library"
   - Search for "Google+ API" or "Google Identity Services"
   - Click "Enable"

3. **Create OAuth 2.0 Credentials**
   - Go to "APIs & Services" > "Credentials"
   - Click "Create Credentials" > "OAuth client ID"
   - If prompted, configure the OAuth consent screen first:
     - Choose "External" user type
     - Fill in app name, user support email, and developer contact
     - Add scopes: `email`, `profile`, `openid`
     - Add test users if needed (for testing)

4. **Configure OAuth Client**
   - Application type: **Web application**
   - Name: `HarmoviaJobs Web Client`
   - Authorized JavaScript origins:
     - `http://localhost:3000` (for local development)
     - `https://harmoviajobs-598229016670.us-central1.run.app` (your production URL)
   - Authorized redirect URIs:
     - `http://localhost:3000/auth/google/callback` (for local development)
     - `https://harmoviajobs-598229016670.us-central1.run.app/auth/google/callback` (production)
   - Click "Create"

5. **Save Your Credentials**
   - Copy the **Client ID** and **Client Secret**
   - You'll need these for environment variables

## Step 2: Configure Environment Variables

### Backend (server/.env)

Add these variables to your `server/.env` file:

```env
# Google OAuth Configuration
GOOGLE_CLIENT_ID=your-google-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-google-client-secret
GOOGLE_REDIRECT_URI=http://localhost:3000/auth/google/callback

# Frontend URL (for production, use your actual domain)
FRONTEND_URL=http://localhost:3000
```

### Frontend (client/.env)

Create or update `client/.env`:

```env
REACT_APP_GOOGLE_CLIENT_ID=your-google-client-id.apps.googleusercontent.com
```

**Note:** Only the Client ID is needed in the frontend. Never expose the Client Secret in frontend code.

### Production (Google Cloud Run)

For production deployment, set these environment variables in Cloud Run:

```bash
# Set environment variables in Cloud Run
gcloud run services update harmoviajobs \
  --region us-central1 \
  --set-env-vars GOOGLE_CLIENT_ID=your-client-id \
  --set-env-vars GOOGLE_CLIENT_SECRET=your-client-secret \
  --set-env-vars GOOGLE_REDIRECT_URI=https://harmoviajobs-598229016670.us-central1.run.app/auth/google/callback \
  --set-env-vars FRONTEND_URL=https://harmoviajobs-598229016670.us-central1.run.app
```

Or set them via Cloud Console:
1. Go to Cloud Run > Your Service > Edit & Deploy New Revision
2. Go to "Variables & Secrets" tab
3. Add the environment variables

## Step 3: Update Database Schema

Run the migration to add Google OAuth support to your database:

```bash
# Option 1: Using psql (if you have direct access)
psql $DATABASE_URL -f server/db/migrations/add-google-oauth.sql

# Option 2: Using Cloud Shell
gcloud sql connect harmoviajobs-db --user=postgres --database=harmoviajobs
# Then paste the SQL from server/db/migrations/add-google-oauth.sql
```

Or manually run these SQL commands:

```sql
-- Add google_id to users table
ALTER TABLE users ADD COLUMN IF NOT EXISTS google_id VARCHAR(255) UNIQUE;
ALTER TABLE users ALTER COLUMN password DROP NOT NULL;
CREATE INDEX IF NOT EXISTS idx_users_google_id ON users(google_id);

-- Add google_id to employers table
ALTER TABLE employers ADD COLUMN IF NOT EXISTS google_id VARCHAR(255) UNIQUE;
ALTER TABLE employers ALTER COLUMN password DROP NOT NULL;
CREATE INDEX IF NOT EXISTS idx_employers_google_id ON employers(google_id);
```

## Step 4: Test Google Sign-In

1. **Start your development server:**
   ```bash
   # Backend
   cd server
   npm start

   # Frontend (in another terminal)
   cd client
   npm start
   ```

2. **Test the flow:**
   - Navigate to `/jobseeker/login` or `/jobseeker/register`
   - Click "Continue with Google" or "Sign up with Google"
   - You should see Google's sign-in popup
   - After signing in, you should be redirected to the dashboard

3. **Check the database:**
   ```bash
   cd server
   npm run db:check-users
   ```
   You should see users with `google_id` populated.

## Troubleshooting

### "Google Identity Services not loaded"
- Check that `REACT_APP_GOOGLE_CLIENT_ID` is set in `client/.env`
- Restart the React development server after adding environment variables
- Check browser console for errors

### "Invalid Google token"
- Verify `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` are correct
- Ensure the redirect URI matches exactly in Google Console
- Check that the OAuth consent screen is configured

### "Google email is not verified"
- The user's Google account must have a verified email
- This is a Google requirement, not something you can bypass

### Button doesn't appear
- Check browser console for JavaScript errors
- Verify the Google Identity Services script is loading
- Check network tab for script loading errors

### Database errors
- Ensure the migration has been run
- Check that `google_id` column exists: `\d users` in psql
- Verify database connection is working

## Security Best Practices

1. **Never expose Client Secret**
   - Only use Client ID in frontend code
   - Keep Client Secret in backend environment variables only

2. **Use HTTPS in Production**
   - Google OAuth requires HTTPS for production
   - Cloud Run provides HTTPS by default

3. **Validate Tokens Server-Side**
   - Always verify Google tokens on the backend
   - Never trust client-side token validation

4. **Handle Account Linking**
   - The implementation automatically links Google accounts to existing email accounts
   - Users can sign in with either method after linking

## How It Works

1. **User clicks "Sign in with Google"**
   - Frontend loads Google Identity Services
   - User authenticates with Google

2. **Google returns ID Token**
   - Frontend receives a JWT token from Google
   - Token is sent to backend API

3. **Backend verifies token**
   - Backend uses Google's library to verify the token
   - Extracts user information (email, name, Google ID)

4. **Create or link account**
   - If user exists with Google ID → sign in
   - If user exists with email → link Google account
   - If new user → create account with Google ID

5. **Return session**
   - Backend returns user data and session token
   - Frontend stores in localStorage and redirects

## Additional Resources

- [Google Identity Services Documentation](https://developers.google.com/identity/gsi/web)
- [Google OAuth 2.0 Guide](https://developers.google.com/identity/protocols/oauth2)
- [Google Cloud Console](https://console.cloud.google.com/)

## Support

If you encounter issues:
1. Check the browser console for errors
2. Check server logs for backend errors
3. Verify all environment variables are set correctly
4. Ensure database migration has been applied
5. Verify Google OAuth credentials are correct

