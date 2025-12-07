const express = require('express');
const router = express.Router();
const sql = require('../../config/database');

// Debug: Log when router is loaded
console.log('Admin courses router loaded');

// Test route to verify admin routes are loaded
router.get('/test', (req, res) => {
  console.log('Test route hit');
  res.json({ message: 'Admin courses routes are working!' });
});

// Get all courses (admin view with stats)
router.get('/', async (req, res) => {
  try {
    const courses = await sql`
      SELECT 
        c.*,
        COUNT(DISTINCT ce.id) as enrollment_count,
        COUNT(DISTINCT cm.id) as module_count,
        COUNT(DISTINCT cl.id) as lesson_count
      FROM courses c
      LEFT JOIN course_enrollments ce ON c.id = ce.course_id
      LEFT JOIN course_modules cm ON c.id = cm.course_id
      LEFT JOIN course_lessons cl ON cm.id = cl.module_id
      GROUP BY c.id
      ORDER BY c.created_at DESC
    `;

    res.json(courses);
  } catch (error) {
    console.error('Get admin courses error:', error);
    res.status(500).json({
      error: 'Internal server error',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Create new course
router.post('/', async (req, res) => {
  try {
    const { title, instructor, category, duration, price, description, image_url } = req.body;

    if (!title || !instructor || !category || !price || !description) {
      return res.status(400).json({ error: 'Title, instructor, category, price, and description are required' });
    }

    const result = await sql`
      INSERT INTO courses (title, instructor, category, duration, price, description, image_url)
      VALUES (${title}, ${instructor}, ${category}, ${duration || null}, ${price}, ${description}, ${image_url || null})
      RETURNING *
    `;

    res.status(201).json({
      message: 'Course created successfully',
      course: result[0]
    });
  } catch (error) {
    console.error('Create course error:', error);
    res.status(500).json({
      error: 'Internal server error',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Update course
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { title, instructor, category, duration, price, description, image_url, rating, students_count } = req.body;

    // Build update query dynamically
    const updates = [];
    const values = [];
    let paramCount = 1;

    if (title !== undefined) {
      updates.push(`title = $${paramCount}`);
      values.push(title);
      paramCount++;
    }
    if (instructor !== undefined) {
      updates.push(`instructor = $${paramCount}`);
      values.push(instructor);
      paramCount++;
    }
    if (category !== undefined) {
      updates.push(`category = $${paramCount}`);
      values.push(category);
      paramCount++;
    }
    if (duration !== undefined) {
      updates.push(`duration = $${paramCount}`);
      values.push(duration);
      paramCount++;
    }
    if (price !== undefined) {
      updates.push(`price = $${paramCount}`);
      values.push(price);
      paramCount++;
    }
    if (description !== undefined) {
      updates.push(`description = $${paramCount}`);
      values.push(description);
      paramCount++;
    }
    if (image_url !== undefined) {
      updates.push(`image_url = $${paramCount}`);
      values.push(image_url);
      paramCount++;
    }
    if (rating !== undefined) {
      updates.push(`rating = $${paramCount}`);
      values.push(rating);
      paramCount++;
    }
    if (students_count !== undefined) {
      updates.push(`students_count = $${paramCount}`);
      values.push(students_count);
      paramCount++;
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: 'No fields to update' });
    }

    updates.push(`updated_at = CURRENT_TIMESTAMP`);
    values.push(id);

    const result = await sql.unsafe(
      `UPDATE courses SET ${updates.join(', ')} WHERE id = $${paramCount} RETURNING *`,
      values
    );

    res.json({
      message: 'Course updated successfully',
      course: result[0]
    });
  } catch (error) {
    console.error('Update course error:', error);
    res.status(500).json({
      error: 'Internal server error',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Delete course
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    // Check if course exists
    const courseResult = await sql`
      SELECT id FROM courses WHERE id = ${id}
    `;

    if (courseResult.length === 0) {
      return res.status(404).json({ error: 'Course not found' });
    }

    // Delete course (cascade will delete modules and lessons)
    await sql`
      DELETE FROM courses WHERE id = ${id}
    `;

    res.json({ message: 'Course deleted successfully' });
  } catch (error) {
    console.error('Delete course error:', error);
    res.status(500).json({
      error: 'Internal server error',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// ========== MODULE MANAGEMENT ==========

// Get modules for a course
router.get('/:courseId/modules', async (req, res) => {
  try {
    const { courseId } = req.params;

    const modules = await sql`
      SELECT * FROM course_modules
      WHERE course_id = ${courseId}
      ORDER BY order_index
    `;

    res.json(modules);
  } catch (error) {
    console.error('Get modules error:', error);
    res.status(500).json({
      error: 'Internal server error',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Create module
router.post('/:courseId/modules', async (req, res) => {
  try {
    const { courseId } = req.params;
    const { title, order_index } = req.body;

    if (!title) {
      return res.status(400).json({ error: 'Module title is required' });
    }

    // Get max order_index if not provided
    let orderIndex = order_index;
    if (orderIndex === undefined || orderIndex === null) {
      const maxOrderResult = await sql`
        SELECT COALESCE(MAX(order_index), 0) + 1 as next_order
        FROM course_modules
        WHERE course_id = ${courseId}
      `;
      orderIndex = maxOrderResult[0]?.next_order || 1;
    }

    const result = await sql`
      INSERT INTO course_modules (course_id, title, order_index)
      VALUES (${courseId}, ${title}, ${orderIndex})
      RETURNING *
    `;

    res.status(201).json({
      message: 'Module created successfully',
      module: result[0]
    });
  } catch (error) {
    console.error('Create module error:', error);
    res.status(500).json({
      error: 'Internal server error',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Update module
router.put('/:courseId/modules/:moduleId', async (req, res) => {
  try {
    const { courseId, moduleId } = req.params;
    const { title, order_index } = req.body;

    const updates = [];
    const values = [];
    let paramCount = 1;

    if (title !== undefined) {
      updates.push(`title = $${paramCount}`);
      values.push(title);
      paramCount++;
    }
    if (order_index !== undefined) {
      updates.push(`order_index = $${paramCount}`);
      values.push(order_index);
      paramCount++;
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: 'No fields to update' });
    }

    values.push(moduleId);
    values.push(courseId);

    const result = await sql.unsafe(
      `UPDATE course_modules SET ${updates.join(', ')} WHERE id = $${paramCount} AND course_id = $${paramCount + 1} RETURNING *`,
      values
    );

    if (result.length === 0) {
      return res.status(404).json({ error: 'Module not found' });
    }

    res.json({
      message: 'Module updated successfully',
      module: result[0]
    });
  } catch (error) {
    console.error('Update module error:', error);
    res.status(500).json({
      error: 'Internal server error',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Delete module
router.delete('/:courseId/modules/:moduleId', async (req, res) => {
  try {
    const { courseId, moduleId } = req.params;

    // Check if module exists
    const moduleResult = await sql`
      SELECT id FROM course_modules WHERE id = ${moduleId} AND course_id = ${courseId}
    `;

    if (moduleResult.length === 0) {
      return res.status(404).json({ error: 'Module not found' });
    }

    // Delete module (cascade will delete lessons)
    await sql`
      DELETE FROM course_modules WHERE id = ${moduleId}
    `;

    res.json({ message: 'Module deleted successfully' });
  } catch (error) {
    console.error('Delete module error:', error);
    res.status(500).json({
      error: 'Internal server error',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// ========== LESSON MANAGEMENT ==========

// Get lessons for a module
router.get('/:courseId/modules/:moduleId/lessons', async (req, res) => {
  try {
    const { moduleId } = req.params;

    const lessons = await sql`
      SELECT * FROM course_lessons
      WHERE module_id = ${moduleId}
      ORDER BY order_index
    `;

    res.json(lessons);
  } catch (error) {
    console.error('Get lessons error:', error);
    res.status(500).json({
      error: 'Internal server error',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Create lesson
router.post('/:courseId/modules/:moduleId/lessons', async (req, res) => {
  try {
    const { moduleId } = req.params;
    const { title, duration, video_url, order_index } = req.body;

    if (!title) {
      return res.status(400).json({ error: 'Lesson title is required' });
    }

    // Get max order_index if not provided
    let orderIndex = order_index;
    if (orderIndex === undefined || orderIndex === null) {
      const maxOrderResult = await sql`
        SELECT COALESCE(MAX(order_index), 0) + 1 as next_order
        FROM course_lessons
        WHERE module_id = ${moduleId}
      `;
      orderIndex = maxOrderResult[0]?.next_order || 1;
    }

    const result = await sql`
      INSERT INTO course_lessons (module_id, title, duration, video_url, order_index)
      VALUES (${moduleId}, ${title}, ${duration || null}, ${video_url || null}, ${orderIndex})
      RETURNING *
    `;

    res.status(201).json({
      message: 'Lesson created successfully',
      lesson: result[0]
    });
  } catch (error) {
    console.error('Create lesson error:', error);
    res.status(500).json({
      error: 'Internal server error',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Update lesson
router.put('/:courseId/modules/:moduleId/lessons/:lessonId', async (req, res) => {
  try {
    const { moduleId, lessonId } = req.params;
    const { title, duration, video_url, order_index } = req.body;

    const updates = [];
    const values = [];
    let paramCount = 1;

    if (title !== undefined) {
      updates.push(`title = $${paramCount}`);
      values.push(title);
      paramCount++;
    }
    if (duration !== undefined) {
      updates.push(`duration = $${paramCount}`);
      values.push(duration);
      paramCount++;
    }
    if (video_url !== undefined) {
      updates.push(`video_url = $${paramCount}`);
      values.push(video_url);
      paramCount++;
    }
    if (order_index !== undefined) {
      updates.push(`order_index = $${paramCount}`);
      values.push(order_index);
      paramCount++;
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: 'No fields to update' });
    }

    values.push(lessonId);
    values.push(moduleId);

    const result = await sql.unsafe(
      `UPDATE course_lessons SET ${updates.join(', ')} WHERE id = $${paramCount} AND module_id = $${paramCount + 1} RETURNING *`,
      values
    );

    if (result.length === 0) {
      return res.status(404).json({ error: 'Lesson not found' });
    }

    res.json({
      message: 'Lesson updated successfully',
      lesson: result[0]
    });
  } catch (error) {
    console.error('Update lesson error:', error);
    res.status(500).json({
      error: 'Internal server error',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Delete lesson
router.delete('/:courseId/modules/:moduleId/lessons/:lessonId', async (req, res) => {
  try {
    const { moduleId, lessonId } = req.params;

    // Check if lesson exists
    const lessonResult = await sql`
      SELECT id FROM course_lessons WHERE id = ${lessonId} AND module_id = ${moduleId}
    `;

    if (lessonResult.length === 0) {
      return res.status(404).json({ error: 'Lesson not found' });
    }

    // Delete lesson
    await sql`
      DELETE FROM course_lessons WHERE id = ${lessonId}
    `;

    res.json({ message: 'Lesson deleted successfully' });
  } catch (error) {
    console.error('Delete lesson error:', error);
    res.status(500).json({
      error: 'Internal server error',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

module.exports = router;

