# PostgreSQL Database Setup Guide

This guide will help you set up PostgreSQL database for HarmoviaJobs.

## Prerequisites

1. PostgreSQL installed locally or access to a cloud PostgreSQL database
2. Node.js and npm installed

## Step 1: Install PostgreSQL

### Local Installation

**Windows:**
- Download from https://www.postgresql.org/download/windows/
- Install and remember the password you set for the `postgres` user

**macOS:**
```bash
brew install postgresql
brew services start postgresql
```

**Linux (Ubuntu/Debian):**
```bash
sudo apt-get update
sudo apt-get install postgresql postgresql-contrib
sudo systemctl start postgresql
```

## Step 2: Create Database

1. Open PostgreSQL command line or pgAdmin
2. Create a new database:

```sql
CREATE DATABASE harmoviajobs;
```

Or using command line:
```bash
psql -U postgres
CREATE DATABASE harmoviajobs;
\q
```

## Step 3: Configure Environment Variables

1. Copy the example environment file:
```bash
cd server
cp .env.example .env
```

2. Edit `.env` and update the `DATABASE_URL`:
```
DATABASE_URL=postgresql://username:password@localhost:5432/harmoviajobs
```

Replace:
- `username` with your PostgreSQL username (usually `postgres`)
- `password` with your PostgreSQL password
- `localhost:5432` with your database host and port
- `harmoviajobs` with your database name

## Step 4: Install Dependencies

```bash
cd server
npm install
```

## Step 5: Initialize Database Schema

Run the initialization script to create all tables:

```bash
npm run db:init
```

Or directly:
```bash
node db/init.js
```

This will create all necessary tables, indexes, and constraints.

## Step 6: Verify Setup

Start the server:
```bash
npm start
```

You should see:
```
Connected to PostgreSQL database
Database schema initialized successfully
Server is running on port 5000
```

## Cloud Database Options

### Option 1: Supabase (Free Tier)
1. Go to https://supabase.com
2. Create a new project
3. Copy the connection string from Settings → Database
4. Update `DATABASE_URL` in `.env`

### Option 2: Railway
1. Go to https://railway.app
2. Create new project → Add PostgreSQL
3. Copy the connection string
4. Update `DATABASE_URL` in `.env`

### Option 3: Heroku Postgres
1. Install Heroku CLI
2. Create app and add Postgres:
```bash
heroku create your-app-name
heroku addons:create heroku-postgresql:hobby-dev
heroku config:get DATABASE_URL
```
3. Copy the DATABASE_URL to your `.env`

## Database Schema

The database includes the following tables:

- **users** - Job seeker accounts
- **employers** - Employer/company accounts
- **user_skills** - User skills
- **user_experience** - Work experience
- **user_education** - Education history
- **jobs** - Job postings
- **job_applications** - Job applications
- **saved_jobs** - Saved jobs by users
- **courses** - Online courses
- **course_modules** - Course modules
- **course_lessons** - Course lessons
- **course_enrollments** - User course enrollments
- **completed_lessons** - Completed lessons tracking
- **certificates** - Course completion certificates

## Troubleshooting

### Connection Error
- Verify PostgreSQL is running: `pg_isready` or check service status
- Check database credentials in `.env`
- Ensure database exists: `psql -U postgres -l`

### Permission Error
- Grant privileges: `GRANT ALL PRIVILEGES ON DATABASE harmoviajobs TO your_username;`
- Check user permissions

### Schema Already Exists
- Drop and recreate: `DROP DATABASE harmoviajobs; CREATE DATABASE harmoviajobs;`
- Or manually drop tables if needed

## Production Deployment

For production, use environment variables from your hosting platform:

- **Railway**: Automatically provides `DATABASE_URL`
- **Heroku**: Automatically provides `DATABASE_URL`
- **Render**: Add `DATABASE_URL` in Environment variables
- **Other platforms**: Add `DATABASE_URL` in your environment variables

## Backup and Restore

### Backup
```bash
pg_dump -U username harmoviajobs > backup.sql
```

### Restore
```bash
psql -U username harmoviajobs < backup.sql
```

