# Debugging Course Loading Error

## Steps to Debug

1. **Open Browser Console** (F12)
2. **Navigate to**: http://localhost:3000/courses/bf4fb997-5b1b-4564-9703-c6216ffc2511
3. **Check Console Logs** - You should see:
   - "Fetching course with ID: ..."
   - "API Call: ..."
   - "API Response: ..." or "API Error: ..."

## Common Issues

### Issue 1: CORS Error
**Symptoms**: Console shows "CORS policy" error
**Fix**: Check server/index.js has `app.use(cors())`

### Issue 2: Network Error
**Symptoms**: "Failed to fetch" or "Network request failed"
**Fix**: 
- Verify backend is running on port 5000
- Check API_BASE_URL in client/src/services/api.js

### Issue 3: Wrong API URL
**Symptoms**: 404 or connection refused
**Fix**: Verify `API_BASE_URL` is `http://localhost:5000/api`

### Issue 4: JSON Parse Error
**Symptoms**: "Unexpected token" or parse error
**Fix**: Check API response format

## Quick Test

Open browser console and run:
```javascript
fetch('http://localhost:5000/api/courses/bf4fb997-5b1b-4564-9703-c6216ffc2511')
  .then(r => r.json())
  .then(data => console.log('Success:', data))
  .catch(err => console.error('Error:', err));
```

This will tell you if the API is accessible from the browser.

