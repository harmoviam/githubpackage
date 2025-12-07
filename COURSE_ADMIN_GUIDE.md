# Course Admin Module Guide

## Overview

The Course Admin Module allows you to manage courses, modules, and lessons through a user-friendly interface. Currently accessible to employers (can be restricted to admin role later).

## Access

- **URL**: `/admin/courses`
- **Access**: Requires employer login (or admin role if implemented)
- **Navigation**: Add a link in the employer dashboard or navbar

## Features

### 1. Course Management (`/admin/courses`)

**Course List Page:**
- View all courses with statistics:
  - Number of modules
  - Number of lessons
  - Number of enrollments
- Actions available:
  - **Manage** (⚙️) - Manage modules and lessons
  - **Edit** (✏️) - Edit course details
  - **Delete** (🗑️) - Delete course (with confirmation)

**Create/Edit Course** (`/admin/courses/new` or `/admin/courses/:id/edit`):
- Fields:
  - Title * (required)
  - Instructor * (required)
  - Category * (required) - Technology, Business, Design, Marketing
  - Duration (optional)
  - Price (INR) * (required)
  - Rating (optional, 0-5)
  - Students Count (optional)
  - Image URL (optional)
  - Description * (required)

### 2. Module Management (`/admin/courses/:id`)

**Module Management Page:**
- View all modules for a course
- Expand/collapse modules to see lessons
- Actions:
  - **Add Module** - Create new module
  - **Add Lesson** - Add lesson to a module
  - **Edit Module** - Edit module title and order
  - **Delete Module** - Delete module (deletes all lessons)

**Module Form:**
- Title * (required)
- Order Index (optional - auto-assigned if not provided)

### 3. Lesson Management

**Lesson Management:**
- View all lessons within a module
- Actions:
  - **Add Lesson** - Create new lesson
  - **Edit Lesson** - Edit lesson details
  - **Delete Lesson** - Delete lesson

**Lesson Form:**
- Title * (required)
- Duration (optional, e.g., "15 minutes")
- Video URL (optional - YouTube or Vimeo URL)
- Order Index (optional - auto-assigned if not provided)

## API Endpoints

### Courses
- `GET /api/admin/courses` - Get all courses with stats
- `POST /api/admin/courses` - Create new course
- `PUT /api/admin/courses/:id` - Update course
- `DELETE /api/admin/courses/:id` - Delete course

### Modules
- `GET /api/admin/courses/:courseId/modules` - Get all modules for a course
- `POST /api/admin/courses/:courseId/modules` - Create module
- `PUT /api/admin/courses/:courseId/modules/:moduleId` - Update module
- `DELETE /api/admin/courses/:courseId/modules/:moduleId` - Delete module

### Lessons
- `GET /api/admin/courses/:courseId/modules/:moduleId/lessons` - Get all lessons for a module
- `POST /api/admin/courses/:courseId/modules/:moduleId/lessons` - Create lesson
- `PUT /api/admin/courses/:courseId/modules/:moduleId/lessons/:lessonId` - Update lesson
- `DELETE /api/admin/courses/:courseId/modules/:moduleId/lessons/:lessonId` - Delete lesson

## Usage Workflow

### Creating a Complete Course

1. **Create Course**
   - Go to `/admin/courses`
   - Click "Create New Course"
   - Fill in course details
   - Save

2. **Add Modules**
   - Click "Manage" (⚙️) on the course
   - Click "Add Module"
   - Enter module title
   - Save

3. **Add Lessons**
   - Expand the module (click chevron)
   - Click "Add Lesson"
   - Fill in lesson details:
     - Title (required)
     - Duration (optional)
     - Video URL (YouTube/Vimeo)
   - Save

4. **Organize Order**
   - Edit modules/lessons to set `order_index` if needed
   - Lower numbers appear first

## Example: Creating a React Course

1. **Course**: "Complete React Mastery"
   - Instructor: "John Doe"
   - Category: Technology
   - Price: ₹2999
   - Description: "Master React from basics to advanced"

2. **Module 1**: "Getting Started"
   - Lesson 1: "Introduction to React" (10 min)
   - Lesson 2: "Setting Up Development Environment" (15 min)
   - Lesson 3: "Your First Component" (20 min)

3. **Module 2**: "Core Concepts"
   - Lesson 1: "Props and State" (25 min)
   - Lesson 2: "Event Handling" (20 min)
   - Lesson 3: "Conditional Rendering" (15 min)

## Tips

- **Order Index**: Leave empty to auto-assign (starts from 1)
- **Video URLs**: Supports YouTube and Vimeo URLs
- **Price**: Enter in INR (will be formatted with ₹ symbol)
- **Cascading Deletes**: Deleting a course deletes all modules and lessons
- **Cascading Deletes**: Deleting a module deletes all its lessons

## Security

Currently, admin routes are protected by employer role. To restrict to admin-only:

1. Add `role` field check in backend routes
2. Update `ProtectedRoute` to check for admin role
3. Create admin user accounts

## Files Created

### Backend
- `server/routes/admin/courses.js` - Admin course management routes

### Frontend
- `client/src/pages/admin/CourseAdmin.js` - Course list page
- `client/src/pages/admin/CourseAdmin.css` - Course list styles
- `client/src/pages/admin/CourseForm.js` - Course create/edit form
- `client/src/pages/admin/CourseForm.css` - Course form styles
- `client/src/pages/admin/CourseModules.js` - Module/lesson management
- `client/src/pages/admin/CourseModules.css` - Module/lesson styles

### API
- Updated `client/src/services/api.js` - Added `adminCoursesAPI`

## Next Steps

1. **Add Admin Link**: Add link to admin panel in employer dashboard or navbar
2. **Test**: Create a test course with modules and lessons
3. **Verify**: Check that courses appear in `/courses` catalog
4. **Customize**: Adjust styling or add features as needed

