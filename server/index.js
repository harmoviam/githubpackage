const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

// Initialize database
const initializeDatabase = require('./db/init');

const app = express();
const PORT = process.env.PORT || 5000;

// Ensure uploads directory exists
const fs = require('fs');
const uploadsDir = path.join(__dirname, 'uploads', 'resumes');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Debug middleware - log all API requests
app.use('/api', (req, res, next) => {
  console.log(`[${req.method}] ${req.path}`);
  next();
});

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/auth/google', require('./routes/google-auth'));
app.use('/api/jobs', require('./routes/jobs'));

// Admin routes - MUST come before /api/courses to avoid route conflicts
try {
  const adminCoursesRouter = require('./routes/admin/courses');
  app.use('/api/admin/courses', adminCoursesRouter);
  console.log('✅ Admin courses routes registered at /api/admin/courses');
  console.log('   Router has', adminCoursesRouter.stack?.length || 0, 'routes');
  // Log all registered routes for debugging
  if (adminCoursesRouter.stack) {
    adminCoursesRouter.stack.forEach((layer) => {
      if (layer.route) {
        const methods = Object.keys(layer.route.methods).join(', ').toUpperCase();
        console.log(`   - ${methods} /api/admin/courses${layer.route.path}`);
      }
    });
  }
} catch (error) {
  console.error('❌ Error loading admin courses routes:', error);
  console.error(error.stack);
}

app.use('/api/courses', require('./routes/courses'));
app.use('/api/users', require('./routes/users'));
app.use('/api/employers', require('./routes/employers'));
app.use('/api/resume', require('./routes/resume'));

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'HarmoviaJobs API is running' });
});

// Direct test route to verify routing works
app.get('/api/admin/courses/direct-test', (req, res) => {
  res.json({ message: 'Direct route works! Admin router should work too.' });
});

// Serve uploaded files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Serve static files from React app in production
// IMPORTANT: This must come AFTER all API routes
if (process.env.NODE_ENV === 'production') {
  // Check for build in public folder (Docker) or client/build (local)
  const buildPath = path.join(__dirname, 'public');
  const clientBuildPath = path.join(__dirname, '../client/build');
  const staticPath = require('fs').existsSync(buildPath) ? buildPath : clientBuildPath;
  
  app.use(express.static(staticPath));
  
  // Only catch GET requests for non-API routes
  app.get('*', (req, res) => {
    // Don't serve static files for API routes
    if (req.path.startsWith('/api/')) {
      return res.status(404).json({ error: 'API route not found' });
    }
    res.sendFile(path.join(staticPath, 'index.html'));
  });
}

// Start server first
const server = app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server is running on port ${PORT}`);
  
  // Initialize database after server starts (non-blocking)
  initializeDatabase().catch(err => {
    console.error('Failed to initialize database:', err);
    console.error('Server will continue running without database initialization');
  });
}).on('error', (err) => {
  console.error('Server error:', err);
  process.exit(1);
});

