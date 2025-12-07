const express = require('express');
const router = express.Router();
const sql = require('../config/database');

// Get all jobs with filters
router.get('/', async (req, res) => {
  try {
    const { category, location, remote, salary, keyword } = req.query;
    
    // Build query dynamically using sql.unsafe for complex filters
    let query = `
      SELECT j.*, e.company_name as employer_company
      FROM jobs j
      LEFT JOIN employers e ON j.employer_id = e.id
      WHERE j.status = 'active'
    `;
    const params = [];
    let paramCount = 1;

    if (keyword) {
      query += ` AND (j.title ILIKE $${paramCount} OR j.description ILIKE $${paramCount} OR j.company ILIKE $${paramCount})`;
      params.push(`%${keyword}%`);
      paramCount++;
    }

    if (category) {
      query += ` AND j.category = $${paramCount}`;
      params.push(category);
      paramCount++;
    }

    if (location) {
      query += ` AND (j.location ILIKE $${paramCount} OR j.location = 'Remote')`;
      params.push(`%${location}%`);
      paramCount++;
    }

    if (remote === 'true') {
      query += ` AND j.remote = true`;
    }

    if (salary) {
      const [min, max] = salary.split('-');
      if (max && max !== '+') {
        query += ` AND j.salary_min >= $${paramCount} AND j.salary_max <= $${paramCount + 1}`;
        params.push(parseInt(min) * 1000, parseInt(max.replace('+', '')) * 1000);
        paramCount += 2;
      } else if (max === '+') {
        query += ` AND j.salary_min >= $${paramCount}`;
        params.push(parseInt(min) * 1000);
        paramCount++;
      }
    }

    query += ` ORDER BY j.created_at DESC`;

    const result = await sql.unsafe(query, params);
    res.json(result);
  } catch (error) {
    console.error('Get jobs error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get job by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const result = await sql`
      SELECT j.*, e.company_name as employer_company, e.about as company_about
      FROM jobs j
      LEFT JOIN employers e ON j.employer_id = e.id
      WHERE j.id = ${id}
    `;

    if (result.length === 0) {
      return res.status(404).json({ error: 'Job not found' });
    }

    res.json(result[0]);
  } catch (error) {
    console.error('Get job error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create new job (employer only)
router.post('/', async (req, res) => {
  try {
    const {
      title,
      company,
      location,
      remote,
      salaryMin,
      salaryMax,
      salaryDisplay,
      type,
      category,
      description,
      requirements,
      benefits,
      employerId
    } = req.body;

    if (!title || !company || !location || !type || !category || !description || !employerId) {
      return res.status(400).json({ error: 'All required fields must be provided' });
    }

    const result = await sql`
      INSERT INTO jobs (
        employer_id, title, company, location, remote, 
        salary_min, salary_max, salary_display, type, category, 
        description, requirements, benefits
      )
      VALUES (${employerId}, ${title}, ${company}, ${location}, ${remote || false}, ${salaryMin}, ${salaryMax}, ${salaryDisplay}, ${type}, ${category}, ${description}, ${requirements || ''}, ${benefits || ''})
      RETURNING *
    `;

    res.status(201).json({
      message: 'Job posted successfully',
      job: result[0]
    });
  } catch (error) {
    console.error('Create job error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update job
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    // Build dynamic update query - use sql.unsafe for dynamic field names
    const fields = [];
    const values = [];
    let paramCount = 1;

    Object.keys(updates).forEach(key => {
      if (key !== 'id' && updates[key] !== undefined) {
        // Map camelCase to snake_case for database columns
        const dbKey = key.replace(/([A-Z])/g, '_$1').toLowerCase();
        fields.push(`${dbKey} = $${paramCount}`);
        values.push(updates[key]);
        paramCount++;
      }
    });

    if (fields.length === 0) {
      return res.status(400).json({ error: 'No fields to update' });
    }

    fields.push(`updated_at = CURRENT_TIMESTAMP`);
    values.push(id);

    const query = `UPDATE jobs SET ${fields.join(', ')} WHERE id = $${paramCount} RETURNING *`;

    // Use sql.unsafe for dynamic queries
    const result = await sql.unsafe(query, values);

    if (result.length === 0) {
      return res.status(404).json({ error: 'Job not found' });
    }

    res.json({
      message: 'Job updated successfully',
      job: result[0]
    });
  } catch (error) {
    console.error('Update job error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete job
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const result = await sql`
      DELETE FROM jobs WHERE id = ${id} RETURNING id
    `;

    if (result.length === 0) {
      return res.status(404).json({ error: 'Job not found' });
    }

    res.json({ message: 'Job deleted successfully' });
  } catch (error) {
    console.error('Delete job error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Apply for job
router.post('/:id/apply', async (req, res) => {
  try {
    const { id } = req.params;
    const { userId, coverLetter } = req.body;

    if (!userId) {
      return res.status(400).json({ error: 'User ID is required' });
    }

    // Check if already applied
    const existing = await sql`
      SELECT id FROM job_applications WHERE job_id = ${id} AND user_id = ${userId}
    `;

    if (existing.length > 0) {
      return res.status(400).json({ error: 'Already applied for this job' });
    }

    const result = await sql`
      INSERT INTO job_applications (job_id, user_id, cover_letter, status)
      VALUES (${id}, ${userId}, ${coverLetter || ''}, 'pending')
      RETURNING *
    `;

    res.status(201).json({
      message: 'Application submitted successfully',
      application: result[0]
    });
  } catch (error) {
    console.error('Apply job error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Save job
router.post('/:id/save', async (req, res) => {
  try {
    const { id } = req.params;
    const { userId } = req.body;

    if (!userId) {
      return res.status(400).json({ error: 'User ID is required' });
    }

    const result = await sql`
      INSERT INTO saved_jobs (job_id, user_id)
      VALUES (${id}, ${userId})
      ON CONFLICT (job_id, user_id) DO NOTHING
      RETURNING *
    `;

    if (result.length === 0) {
      return res.status(400).json({ error: 'Job already saved' });
    }

    res.status(201).json({
      message: 'Job saved successfully',
      savedJob: result[0]
    });
  } catch (error) {
    console.error('Save job error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
