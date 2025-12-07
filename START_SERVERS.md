# How to Start the Servers

## Option 1: Start Both Servers (Recommended)

From the root directory (`HarmoviaJobs`):
```bash
npm run dev
```

This starts both the React frontend (port 3000) and Node.js backend (port 5000).

## Option 2: Start Servers Separately

### Terminal 1 - Backend Server
```bash
cd server
npm start
```

### Terminal 2 - Frontend Server
```bash
cd client
npm start
```

## Troubleshooting

### Port 3000 Already in Use
If you get an error that port 3000 is in use:
1. Find the process: `netstat -ano | findstr :3000`
2. Kill the process or use a different port: `set PORT=3001 && npm start`

### React Server Not Starting
1. Make sure dependencies are installed: `cd client && npm install`
2. Check for errors in the terminal output
3. Try deleting `node_modules` and reinstalling: `rm -rf node_modules && npm install`

### Backend Server Not Starting
1. Check if PostgreSQL is running
2. Verify `.env` file exists in `server/` directory
3. Check database connection: `npm run db:init`

## Access URLs

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **API Health Check**: http://localhost:5000/api/health

