# Quick Fix for Course Loading Error

## The Problem
You're seeing "Failed to load course. Please try again."

## Solution Steps

### Step 1: Check Browser Console
1. Open http://localhost:3000/courses/bf4fb997-5b1b-4564-9703-c6216ffc2511
2. Press **F12** to open Developer Tools
3. Go to **Console** tab
4. Look for error messages - they will tell you exactly what's wrong

### Step 2: Verify Backend is Running
```bash
# Check if backend is running
curl http://localhost:5000/api/health
```

Should return: `{"status":"OK","message":"HarmoviaJobs API is running"}`

### Step 3: Test API Directly in Browser
Open browser console (F12) and run:
```javascript
fetch('http://localhost:5000/api/courses/bf4fb997-5b1b-4564-9703-c6216ffc2511')
  .then(r => r.json())
  .then(data => {
    console.log('✅ API Works!', data);
    alert('API is working! Check console for data.');
  })
  .catch(err => {
    console.error('❌ API Error:', err);
    alert('API Error: ' + err.message);
  });
```

### Step 4: Common Fixes

**If you see CORS error:**
- Backend CORS is already enabled, but restart the server:
  ```bash
  # Stop server (Ctrl+C) and restart
  cd server
  node index.js
  ```

**If you see "Failed to fetch":**
- Backend might not be running
- Check port 5000 is not blocked
- Verify DATABASE_URL is set in server/.env

**If you see 404:**
- Make sure you're using the correct course ID (UUID)
- The course ID is: `bf4fb997-5b1b-4564-9703-c6216ffc2511`

**If you see Network Error:**
- Check if both servers are running:
  - Frontend: http://localhost:3000
  - Backend: http://localhost:5000

### Step 5: Restart Everything
```bash
# Stop all servers (Ctrl+C)
# Then restart:
npm run dev
```

## What the Console Should Show

When it works, you should see:
```
Fetching course with ID: bf4fb997-5b1b-4564-9703-c6216ffc2511
API Call: http://localhost:5000/api/courses/bf4fb997-5b1b-4564-9703-c6216ffc2511 GET
API Response: {id: "...", title: "...", modules: [...]}
Course data received: {...}
```

## Still Not Working?

Share the **exact error message** from the browser console (F12 → Console tab) and I can help fix it!

