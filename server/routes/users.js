const express = require('express');
const router = express.Router();
const sql = require('../config/database');

// Get user profile
router.get('/:id/profile', async (req, res) => {
  try {
    const { id } = req.params;

    // Check database connection
    if (!sql || typeof sql !== 'function') {
      console.error('Database connection not available');
      return res.status(500).json({ error: 'Database connection error. Please check your database configuration.' });
    }

    let userResult;
    try {
      userResult = await sql`
        SELECT id, full_name, email, phone, location, bio, resume_url, created_at FROM users WHERE id = ${id}
      `;
    } catch (dbError) {
      console.error('Database query error:', dbError);
      // Check if it's a table doesn't exist error
      if (dbError.message && (dbError.message.includes('does not exist') || dbError.code === '42P01')) {
        return res.status(500).json({ 
          error: 'Database not initialized. Please run: cd server && npm run db:init' 
        });
      }
      throw dbError;
    }

    if (userResult.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    const user = userResult[0];

    // Get skills (handle if table doesn't exist)
    let skillsResult = [];
    try {
      skillsResult = await sql`
        SELECT skill FROM user_skills WHERE user_id = ${id} ORDER BY created_at
      `;
    } catch (err) {
      console.warn('Could not fetch skills:', err.message);
    }

    // Get experience (handle if table doesn't exist)
    let experienceResult = [];
    try {
      experienceResult = await sql`
        SELECT * FROM user_experience WHERE user_id = ${id} ORDER BY created_at
      `;
    } catch (err) {
      console.warn('Could not fetch experience:', err.message);
    }

    // Get education (handle if table doesn't exist)
    let educationResult = [];
    try {
      educationResult = await sql`
        SELECT * FROM user_education WHERE user_id = ${id} ORDER BY created_at
      `;
    } catch (err) {
      console.warn('Could not fetch education:', err.message);
    }

    res.json({
      ...user,
      fullName: user.full_name,
      skills: skillsResult.map(r => r.skill),
      experience: experienceResult,
      education: educationResult
    });
  } catch (error) {
    console.error('Get profile error:', error);
    console.error('Error stack:', error.stack);
    // Return more detailed error in development
    const errorMessage = process.env.NODE_ENV === 'production' 
      ? 'Internal server error' 
      : error.message || 'Internal server error';
    res.status(500).json({ 
      error: errorMessage,
      details: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
});

// Update user profile
router.put('/:id/profile', async (req, res) => {
  try {
    const { id } = req.params;
    const { fullName, email, phone, location, bio, skills, experience, education } = req.body;

    // Update basic profile
    if (fullName || email || phone || location || bio !== undefined) {
      const updates = [];
      const values = [];
      let paramCount = 1;

      if (fullName) {
        updates.push(`full_name = $${paramCount}`);
        values.push(fullName);
        paramCount++;
      }
      if (email) {
        updates.push(`email = $${paramCount}`);
        values.push(email);
        paramCount++;
      }
      if (phone !== undefined) {
        updates.push(`phone = $${paramCount}`);
        values.push(phone);
        paramCount++;
      }
      if (location !== undefined) {
        updates.push(`location = $${paramCount}`);
        values.push(location);
        paramCount++;
      }
      if (bio !== undefined) {
        updates.push(`bio = $${paramCount}`);
        values.push(bio);
        paramCount++;
      }
      updates.push(`updated_at = CURRENT_TIMESTAMP`);
      values.push(id);

      await sql.unsafe(
        `UPDATE users SET ${updates.join(', ')} WHERE id = $${paramCount}`,
        values
      );
    }

    // Update skills
    if (Array.isArray(skills)) {
      // Delete existing skills
      await sql`DELETE FROM user_skills WHERE user_id = ${id}`;
      
      // Insert new skills
      for (const skill of skills) {
        await sql`
          INSERT INTO user_skills (user_id, skill) VALUES (${id}, ${skill})
        `;
      }
    }

    // Update experience
    if (Array.isArray(experience)) {
      await sql`DELETE FROM user_experience WHERE user_id = ${id}`;
      
      for (const exp of experience) {
        await sql`
          INSERT INTO user_experience (user_id, title, company, period, description)
          VALUES (${id}, ${exp.title}, ${exp.company}, ${exp.period}, ${exp.description || ''})
        `;
      }
    }

    // Update education
    if (Array.isArray(education)) {
      await sql`DELETE FROM user_education WHERE user_id = ${id}`;
      
      for (const edu of education) {
        await sql`
          INSERT INTO user_education (user_id, degree, institution, year)
          VALUES (${id}, ${edu.degree}, ${edu.institution}, ${edu.year || ''})
        `;
      }
    }

    res.json({ message: 'Profile updated successfully' });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get user applications
router.get('/:id/applications', async (req, res) => {
  try {
    const { id } = req.params;

    const result = await sql`
      SELECT ja.*, j.title as job_title, j.company, j.location, j.type
      FROM job_applications ja
      JOIN jobs j ON ja.job_id = j.id
      WHERE ja.user_id = ${id}
      ORDER BY ja.applied_at DESC
    `;

    res.json(result);
  } catch (error) {
    console.error('Get applications error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get saved jobs
router.get('/:id/saved-jobs', async (req, res) => {
  try {
    const { id } = req.params;

    const result = await sql`
      SELECT j.*, sj.saved_at
      FROM saved_jobs sj
      JOIN jobs j ON sj.job_id = j.id
      WHERE sj.user_id = ${id}
      ORDER BY sj.saved_at DESC
    `;

    res.json(result);
  } catch (error) {
    console.error('Get saved jobs error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
