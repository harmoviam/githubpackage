# Running HarmoviaJobs Locally

## Quick Start

The servers are starting! Wait a few seconds for them to initialize.

## Access URLs

Once the servers are ready:

- **Frontend (React)**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **API Health Check**: http://localhost:5000/api/health

## What's Running

1. **Backend Server** (Node.js/Express)
   - Port: 5000
   - API endpoints: `/api/*`
   - Database: PostgreSQL (via DATABASE_URL)

2. **Frontend Server** (React)
   - Port: 3000
   - Auto-opens in browser
   - Hot reload enabled

## Testing Course Video Feature

1. **Open the app**: http://localhost:3000
2. **Navigate to courses**: Click "Learning" or go to http://localhost:3000/courses
3. **Select a course**: Click on any course
4. **Test video**: Click "Watch" button on any lesson
5. **Verify**: Video should load in the sidebar player

## Stopping the Servers

Press `Ctrl + C` in the terminal where `npm run dev` is running.

## Troubleshooting

### Port Already in Use

If port 3000 or 5000 is already in use:

**Windows:**
```powershell
# Find process using port 3000
netstat -ano | findstr :3000

# Kill process (replace PID with actual process ID)
taskkill /PID <PID> /F
```

**Or change ports:**
```bash
# Frontend on different port
cd client
set PORT=3001 && npm start

# Backend on different port
cd server
set PORT=5001 && node index.js
```

### Database Connection Issues

1. Check `server/.env` file exists
2. Verify `DATABASE_URL` is set correctly
3. Test connection:
   ```bash
   cd server
   npm run db:init
   ```

### Servers Not Starting

1. **Install dependencies**:
   ```bash
   npm run install-all
   ```

2. **Check Node version**:
   ```bash
   node --version  # Should be 14+ or 18+
   ```

3. **Check for errors** in terminal output

## Development Tips

- **Hot Reload**: Frontend auto-reloads on file changes
- **API Changes**: Restart backend server after route changes
- **Database Changes**: Run `npm run db:init` in server directory
- **Console Logs**: Check browser console (F12) for frontend errors
- **Server Logs**: Check terminal for backend errors

## Next Steps

1. ✅ Servers are running
2. ✅ Open http://localhost:3000
3. ✅ Test course video functionality
4. ✅ Check API at http://localhost:5000/api/health

Enjoy developing! 🚀

