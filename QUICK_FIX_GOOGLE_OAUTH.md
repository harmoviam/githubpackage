# Quick Fix: Google OAuth Error 401

## The Problem
"Error 401: invalid_client - no registered origin"

## The Fix (2 minutes)

1. **Open Google Cloud Console:**
   https://console.cloud.google.com/apis/credentials?project=harmoviajobs

2. **Click on your OAuth 2.0 Client ID** (the one with ID ending in `...2k8te.apps.googleusercontent.com`)

3. **In "Authorized JavaScript origins", add:**
   ```
   https://harmoviajobs-598229016670.us-central1.run.app
   ```

4. **In "Authorized redirect URIs", add:**
   ```
   https://harmoviajobs-598229016670.us-central1.run.app/auth/google/callback
   ```

5. **Click SAVE**

6. **Wait 2-3 minutes**, then try again

## Visual Guide

```
Google Cloud Console
└── APIs & Services
    └── Credentials
        └── OAuth 2.0 Client IDs
            └── [Your Client ID] ← Click Edit (pencil icon)
                ├── Authorized JavaScript origins
                │   └── Add: https://harmoviajobs-598229016670.us-central1.run.app
                └── Authorized redirect URIs
                    └── Add: https://harmoviajobs-598229016670.us-central1.run.app/auth/google/callback
```

That's it! The error should be fixed after Google propagates the changes (usually 1-5 minutes).

