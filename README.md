# HarmoviaJobs - Modern Job Portal Platform

A comprehensive job portal website with online learning system built with React and Node.js.

## Features

### Job Seeker Features
- ✅ Elegant registration and login forms
- ✅ Profile creation with resume upload, skills, experience, education
- ✅ Job search with filters (location, salary, category, remote)
- ✅ Dashboard showing saved jobs, applied jobs, recommended jobs
- ✅ Access to online learning courses
- ✅ Course progress tracking

### Employer Features
- ✅ Employer sign-up and login pages
- ✅ Company profile setup (logo, about, website, industry)
- ✅ Job posting form with multiple input sections
- ✅ Dashboard with list of posted jobs, applicants, statistics

### Online Learning System
- ✅ Course catalog page with categories
- ✅ Course detail pages with video lessons, modules, progress bars
- ✅ Certificate of completion design

## Tech Stack

- **Frontend**: React 18, React Router, CSS3
- **Backend**: Node.js, Express
- **Styling**: Custom CSS with modern design system

## Installation

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn

### Setup Instructions

1. **Install dependencies for all projects:**
   ```bash
   npm run install-all
   ```

   Or install separately:
   ```bash
   # Root dependencies
   npm install

   # Client dependencies
   cd client
   npm install

   # Server dependencies
   cd ../server
   npm install
   ```

2. **Configure environment variables:**
   ```bash
   cd server
   cp .env.example .env
   # Edit .env with your configuration
   ```

3. **Run the application:**
   ```bash
   # From root directory - runs both client and server
   npm run dev

   # Or run separately:
   # Terminal 1 - Server
   npm run server

   # Terminal 2 - Client
   npm run client
   ```

4. **Access the application:**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000

## Project Structure

```
HarmoviaJobs/
├── client/                 # React frontend
│   ├── public/
│   ├── src/
│   │   ├── components/     # Reusable components
│   │   │   └── layout/     # Navbar, Footer
│   │   ├── pages/          # Page components
│   │   │   ├── jobseeker/  # Job seeker pages
│   │   │   ├── employer/   # Employer pages
│   │   │   └── learning/   # Learning system pages
│   │   ├── App.js
│   │   └── index.js
│   └── package.json
├── server/                  # Node.js backend
│   ├── routes/             # API routes
│   │   ├── auth.js
│   │   ├── jobs.js
│   │   ├── courses.js
│   │   ├── users.js
│   │   └── employers.js
│   ├── index.js
│   └── package.json
└── package.json
```

## API Endpoints

### Authentication
- `POST /api/auth/jobseeker/register` - Register job seeker
- `POST /api/auth/jobseeker/login` - Login job seeker
- `POST /api/auth/employer/register` - Register employer
- `POST /api/auth/employer/login` - Login employer

### Jobs
- `GET /api/jobs` - Get all jobs (with filters)
- `GET /api/jobs/:id` - Get job by ID
- `POST /api/jobs` - Create new job
- `PUT /api/jobs/:id` - Update job
- `DELETE /api/jobs/:id` - Delete job

### Courses
- `GET /api/courses` - Get all courses
- `GET /api/courses/:id` - Get course by ID
- `POST /api/courses/:id/enroll` - Enroll in course

### Users
- `GET /api/users/:id/profile` - Get user profile
- `PUT /api/users/:id/profile` - Update user profile
- `GET /api/users/:id/applications` - Get user applications
- `GET /api/users/:id/saved-jobs` - Get saved jobs

### Employers
- `GET /api/employers/:id/profile` - Get employer profile
- `PUT /api/employers/:id/profile` - Update employer profile
- `GET /api/employers/:id/jobs` - Get employer's jobs
- `GET /api/employers/:id/jobs/:jobId/applications` - Get job applications

## Design Features

- Modern, clean UI with soft rounded elements
- Professional color scheme (blue, teal, white, gray)
- Subtle gradients and shadows
- Icon-based navigation
- Fully responsive layout (desktop + mobile)

## Development

### Building for Production

```bash
# Build React app
cd client
npm run build

# The built files will be in client/build
# Server will serve these files in production mode
```

## License

MIT

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

