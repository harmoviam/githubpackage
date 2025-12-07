# Fix Google OAuth "Error 401: invalid_client" - No Registered Origin

## Problem
You're seeing: **"Access blocked: Authorization Error - Error 401: invalid_client - no registered origin"**

This means your production domain is not registered in Google Cloud Console OAuth credentials.

## Solution: Update Google OAuth Credentials

### Step 1: Go to Google Cloud Console

1. Visit: https://console.cloud.google.com/
2. Select your project: **harmoviajobs** (or the project where your OAuth credentials are)
3. Navigate to: **APIs & Services** > **Credentials**

### Step 2: Find Your OAuth 2.0 Client

1. Look for the OAuth 2.0 Client ID that matches:
   - Client ID: `598229016670-00rg1f0nnei6mq64qr55fchvvef2k8te.apps.googleusercontent.com`
2. Click on the **pencil icon** (Edit) next to it

### Step 3: Add Authorized JavaScript Origins

In the **Authorized JavaScript origins** section, make sure you have:

```
https://harmoviajobs-598229016670.us-central1.run.app
```

**Important:**
- Must start with `https://` (not `http://`)
- No trailing slash
- Exact match with your Cloud Run URL

### Step 4: Add Authorized Redirect URIs

In the **Authorized redirect URIs** section, add:

```
https://harmoviajobs-598229016670.us-central1.run.app/auth/google/callback
```

**Note:** For Google Identity Services (the new method we're using), you might not need redirect URIs, but it's good to have them.

### Step 5: Save Changes

1. Click **Save** at the bottom
2. Wait a few minutes for changes to propagate (usually 1-5 minutes)

### Step 6: Test Again

1. Clear your browser cache or use incognito mode
2. Visit: https://harmoviajobs-598229016670.us-central1.run.app
3. Try Google Sign-In again

## Complete List of Origins to Add

For your production environment, add:

**Authorized JavaScript origins:**
```
https://harmoviajobs-598229016670.us-central1.run.app
```

**Authorized redirect URIs:**
```
https://harmoviajobs-598229016670.us-central1.run.app/auth/google/callback
```

For local development (optional, if you test locally):
```
http://localhost:3000
http://localhost:3000/auth/google/callback
```

## Verification Checklist

- [ ] OAuth consent screen is configured
- [ ] Authorized JavaScript origins includes your production URL
- [ ] URL uses `https://` (not `http://`)
- [ ] No trailing slashes in URLs
- [ ] Changes saved in Google Cloud Console
- [ ] Waited 1-5 minutes for propagation
- [ ] Cleared browser cache or using incognito mode

## Still Not Working?

If it still doesn't work after following these steps:

1. **Check the exact error message** in browser console (F12 > Console)
2. **Verify the Client ID** matches in:
   - Google Cloud Console
   - Your Dockerfile build arg
   - Your Cloud Run environment variables
3. **Check OAuth Consent Screen**:
   - Go to "APIs & Services" > "OAuth consent screen"
   - Make sure it's published (not in testing mode, or add your email as a test user)
4. **Verify the domain** - Make sure you're accessing the exact URL: `https://harmoviajobs-598229016670.us-central1.run.app`

## Quick Fix Command (Alternative)

If you prefer using gcloud CLI:

```bash
# This requires the OAuth client to be managed via API
# Usually easier to do via Console UI
```

**Recommendation:** Use the Google Cloud Console UI as shown above - it's the most reliable method.

