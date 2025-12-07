const express = require('express');
const router = express.Router();
const sql = require('../config/database');

// Get all courses
router.get('/', async (req, res) => {
  try {
    const { category } = req.query;
    
    if (category && category !== 'all') {
      const result = await sql`
        SELECT * FROM courses WHERE category = ${category} ORDER BY created_at DESC
      `;
      res.json(result);
    } else {
      const result = await sql`
        SELECT * FROM courses ORDER BY created_at DESC
      `;
      res.json(result);
    }
  } catch (error) {
    console.error('Get courses error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get course by ID with modules and lessons
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    // Get course
    const courseResult = await sql`
      SELECT * FROM courses WHERE id = ${id}
    `;

    if (courseResult.length === 0) {
      return res.status(404).json({ error: 'Course not found' });
    }

    const course = courseResult[0];

    // Get modules with lessons
    // Handle case where there are no modules or lessons
    let modulesResult = [];
    try {
      modulesResult = await sql`
        SELECT m.*, 
               COALESCE(
                 json_agg(
                   json_build_object(
                     'id', l.id,
                     'title', l.title,
                     'duration', l.duration,
                     'video_url', l.video_url,
                     'order_index', l.order_index
                   ) ORDER BY l.order_index
                 ) FILTER (WHERE l.id IS NOT NULL),
                 '[]'::json
               ) as lessons
        FROM course_modules m
        LEFT JOIN course_lessons l ON m.id = l.module_id
        WHERE m.course_id = ${id}
        GROUP BY m.id
        ORDER BY m.order_index
      `;
    } catch (moduleError) {
      console.error('Error fetching modules:', moduleError);
      // If modules table doesn't exist or query fails, set empty array
      modulesResult = [];
    }

    // Parse lessons JSON if needed and ensure modules is always an array
    if (modulesResult && modulesResult.length > 0) {
      modulesResult = modulesResult.map(module => {
        // Parse lessons if it's a JSON string
        if (module.lessons && typeof module.lessons === 'string') {
          try {
            module.lessons = JSON.parse(module.lessons);
          } catch (e) {
            console.warn('Failed to parse lessons JSON:', e);
            module.lessons = [];
          }
        }
        // Ensure lessons is always an array
        if (!Array.isArray(module.lessons)) {
          module.lessons = [];
        }
        return module;
      });
    }
    
    course.modules = modulesResult || [];

    res.json(course);
  } catch (error) {
    console.error('Get course error:', error);
    console.error('Error details:', {
      message: error.message,
      code: error.code,
      stack: error.stack
    });
    
    // Provide more helpful error messages
    if (error.message && error.message.includes('does not exist')) {
      return res.status(500).json({ 
        error: 'Database tables not found. Please run: cd server && npm run db:init' 
      });
    }
    
    res.status(500).json({ 
      error: 'Internal server error',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Enroll in course
router.post('/:id/enroll', async (req, res) => {
  try {
    const { id } = req.params;
    const { userId } = req.body;

    if (!userId) {
      return res.status(400).json({ error: 'User ID is required' });
    }

    // Check if already enrolled
    const existing = await sql`
      SELECT id FROM course_enrollments WHERE course_id = ${id} AND user_id = ${userId}
    `;

    if (existing.length > 0) {
      return res.status(400).json({ error: 'Already enrolled in this course' });
    }

    const result = await sql`
      INSERT INTO course_enrollments (course_id, user_id, progress)
      VALUES (${id}, ${userId}, 0)
      RETURNING *
    `;

    res.status(201).json({
      message: 'Enrolled successfully',
      enrollment: result[0]
    });
  } catch (error) {
    console.error('Enroll error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get user's enrolled courses
router.get('/user/:userId/enrollments', async (req, res) => {
  try {
    const { userId } = req.params;

    const result = await sql`
      SELECT c.*, ce.progress, ce.enrolled_at, ce.completed_at
      FROM course_enrollments ce
      JOIN courses c ON ce.course_id = c.id
      WHERE ce.user_id = ${userId}
      ORDER BY ce.enrolled_at DESC
    `;

    res.json(result);
  } catch (error) {
    console.error('Get enrollments error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Mark lesson as completed
router.post('/:courseId/lessons/:lessonId/complete', async (req, res) => {
  try {
    const { courseId, lessonId } = req.params;
    const { userId } = req.body;

    if (!userId) {
      return res.status(400).json({ error: 'User ID is required' });
    }

    // Get enrollment
    const enrollmentResult = await sql`
      SELECT id FROM course_enrollments WHERE course_id = ${courseId} AND user_id = ${userId}
    `;

    if (enrollmentResult.length === 0) {
      return res.status(404).json({ error: 'Not enrolled in this course' });
    }

    const enrollmentId = enrollmentResult[0].id;

    // Mark lesson as completed
    await sql`
      INSERT INTO completed_lessons (enrollment_id, lesson_id)
      VALUES (${enrollmentId}, ${lessonId})
      ON CONFLICT (enrollment_id, lesson_id) DO NOTHING
    `;

    // Update progress
    const totalLessonsResult = await sql`
      SELECT COUNT(*) as total
      FROM course_lessons cl
      JOIN course_modules cm ON cl.module_id = cm.id
      WHERE cm.course_id = ${courseId}
    `;

    const completedLessonsResult = await sql`
      SELECT COUNT(*) as completed FROM completed_lessons WHERE enrollment_id = ${enrollmentId}
    `;

    const total = parseInt(totalLessonsResult[0].total);
    const completed = parseInt(completedLessonsResult[0].completed);
    const progress = total > 0 ? Math.round((completed / total) * 100) : 0;

    await sql`
      UPDATE course_enrollments SET progress = ${progress} WHERE id = ${enrollmentId}
    `;

    // Check if course is completed
    if (progress === 100) {
      await sql`
        UPDATE course_enrollments SET completed_at = CURRENT_TIMESTAMP WHERE id = ${enrollmentId}
      `;

      // Generate certificate
      const certificateId = `CERT-${Date.now()}-${courseId.substring(0, 8)}`;
      await sql`
        INSERT INTO certificates (enrollment_id, certificate_id) VALUES (${enrollmentId}, ${certificateId})
      `;
    }

    res.json({ message: 'Lesson marked as completed', progress });
  } catch (error) {
    console.error('Complete lesson error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
