# Testing Course Video Functionality Locally

## Step 1: Start the Development Servers

From the project root directory:

```bash
npm run dev
```

This will start:
- **Backend server** on http://localhost:5000
- **Frontend server** on http://localhost:3000

## Step 2: Verify Servers Are Running

1. **Check Backend**: Open http://localhost:5000/api/health
   - Should return: `{"status":"OK","message":"HarmoviaJobs API is running"}`

2. **Check Frontend**: Open http://localhost:3000
   - Should see the HarmoviaJobs homepage

## Step 3: Test Course Video Feature

### Option A: Use Existing Course Data

1. Navigate to: http://localhost:3000/courses
2. Click on any course
3. You should see the course detail page with modules and lessons
4. Click the **"Watch"** button on any lesson
5. The video should load in the sidebar player

### Option B: Create Test Course with Video

If you don't have courses in your database, you can add test data:

#### Using SQL (Recommended):

```sql
-- Insert a test course
INSERT INTO courses (title, description, instructor, category, duration, price, students, rating)
VALUES (
  'Introduction to React',
  'Learn React from scratch',
  'John Doe',
  'Technology',
  '10 hours',
  49.99,
  100,
  4.5
) RETURNING id;

-- Note the course ID, then insert a module
INSERT INTO course_modules (course_id, title, order_index)
VALUES (1, 'Getting Started', 1) RETURNING id;

-- Note the module ID, then insert a lesson with video URL
INSERT INTO course_lessons (module_id, title, duration, video_url, order_index)
VALUES (
  1,
  'Welcome to React',
  '5:30',
  'https://www.youtube.com/watch?v=dQw4w9WgXcQ',  -- Replace with actual video URL
  1
);
```

#### Using API:

```bash
# Create a course (you'll need to implement this endpoint or use SQL)
# Then add modules and lessons with video URLs
```

## Step 4: Test Video Player Features

### Test YouTube Videos:
1. Add a lesson with YouTube URL: `https://www.youtube.com/watch?v=VIDEO_ID`
2. Click "Watch" - should embed YouTube player

### Test Vimeo Videos:
1. Add a lesson with Vimeo URL: `https://vimeo.com/VIDEO_ID`
2. Click "Watch" - should embed Vimeo player

### Test Direct Video URLs:
1. Add a lesson with direct video URL: `https://example.com/video.mp4`
2. Click "Watch" - should use HTML5 video player

## Step 5: Verify Functionality

✅ **Check these features:**
- [ ] Video loads when clicking "Watch" button
- [ ] Selected lesson is highlighted
- [ ] Video player shows lesson title and duration
- [ ] Can switch between different lessons
- [ ] Video player updates when selecting new lesson
- [ ] Loading state shows while fetching course data
- [ ] Error message shows if course not found

## Troubleshooting

### Video Not Loading

1. **Check Browser Console** (F12):
   - Look for CORS errors
   - Check for network errors
   - Verify API calls are successful

2. **Check Network Tab**:
   - Verify course API call returns data
   - Check if video URL is in the response

3. **Verify Video URL Format**:
   - YouTube: `https://www.youtube.com/watch?v=VIDEO_ID`
   - Vimeo: `https://vimeo.com/VIDEO_ID`
   - Direct: `https://example.com/video.mp4`

### API Not Responding

1. **Check Backend Server**:
   ```bash
   curl http://localhost:5000/api/health
   ```

2. **Check Database Connection**:
   - Verify `DATABASE_URL` in `server/.env`
   - Test connection: `cd server && npm run db:init`

3. **Check API Endpoint**:
   ```bash
   curl http://localhost:5000/api/courses/1
   ```

### Course Not Found

1. **Verify Course Exists**:
   ```sql
   SELECT * FROM courses;
   SELECT * FROM course_modules;
   SELECT * FROM course_lessons;
   ```

2. **Check Course ID**:
   - Use correct course ID in URL: `/courses/1` (not `/courses/0`)

## Quick Test Script

```bash
# Test API endpoint
curl http://localhost:5000/api/courses/1

# Should return JSON with course data including modules and lessons
```

## Expected Behavior

1. **Page Load**:
   - Shows loading message
   - Fetches course data from API
   - Displays course information
   - Auto-selects first lesson if available

2. **Clicking "Watch"**:
   - Updates selected lesson state
   - Loads video in sidebar player
   - Highlights selected lesson
   - Shows lesson title and duration

3. **Video Player**:
   - YouTube/Vimeo: Embedded iframe player
   - Direct URLs: HTML5 video element
   - Responsive 16:9 aspect ratio
   - Fullscreen support

## Next Steps

After testing locally:
- [ ] Test with different video URL formats
- [ ] Test with multiple courses
- [ ] Test lesson completion tracking
- [ ] Test progress calculation
- [ ] Test on different browsers

