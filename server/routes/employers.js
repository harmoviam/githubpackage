const express = require('express');
const router = express.Router();
const sql = require('../config/database');

// Get employer profile
router.get('/:id/profile', async (req, res) => {
  try {
    const { id } = req.params;

    const result = await sql`
      SELECT id, company_name, email, phone, website, industry, location, about, logo_url, created_at FROM employers WHERE id = ${id}
    `;

    if (result.length === 0) {
      return res.status(404).json({ error: 'Employer not found' });
    }

    const employer = result[0];
    res.json({
      ...employer,
      companyName: employer.company_name
    });
  } catch (error) {
    console.error('Get employer profile error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update employer profile
router.put('/:id/profile', async (req, res) => {
  try {
    const { id } = req.params;
    const { companyName, email, phone, website, industry, location, about, logoUrl } = req.body;

    const updates = [];
    const values = [];
    let paramCount = 1;

    if (companyName) {
      updates.push(`company_name = $${paramCount}`);
      values.push(companyName);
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
    if (website !== undefined) {
      updates.push(`website = $${paramCount}`);
      values.push(website);
      paramCount++;
    }
    if (industry !== undefined) {
      updates.push(`industry = $${paramCount}`);
      values.push(industry);
      paramCount++;
    }
    if (location !== undefined) {
      updates.push(`location = $${paramCount}`);
      values.push(location);
      paramCount++;
    }
    if (about !== undefined) {
      updates.push(`about = $${paramCount}`);
      values.push(about);
      paramCount++;
    }
    if (logoUrl !== undefined) {
      updates.push(`logo_url = $${paramCount}`);
      values.push(logoUrl);
      paramCount++;
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: 'No fields to update' });
    }

    updates.push(`updated_at = CURRENT_TIMESTAMP`);
    values.push(id);

    const result = await sql.unsafe(
      `UPDATE employers SET ${updates.join(', ')} WHERE id = $${paramCount} RETURNING *`,
      values
    );

    if (result.length === 0) {
      return res.status(404).json({ error: 'Employer not found' });
    }

    res.json({
      message: 'Profile updated successfully',
      employer: result[0]
    });
  } catch (error) {
    console.error('Update employer profile error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get employer's jobs
router.get('/:id/jobs', async (req, res) => {
  try {
    const { id } = req.params;

    const result = await sql`
      SELECT j.*, 
             (SELECT COUNT(*) FROM job_applications WHERE job_id = j.id) as applications_count
      FROM jobs j
      WHERE j.employer_id = ${id}
      ORDER BY j.created_at DESC
    `;

    res.json(result);
  } catch (error) {
    console.error('Get employer jobs error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get job applications
router.get('/:id/jobs/:jobId/applications', async (req, res) => {
  try {
    const { id, jobId } = req.params;

    // Verify job belongs to employer
    const jobCheck = await sql`
      SELECT id FROM jobs WHERE id = ${jobId} AND employer_id = ${id}
    `;

    if (jobCheck.length === 0) {
      return res.status(404).json({ error: 'Job not found or access denied' });
    }

    const result = await sql`
      SELECT ja.*, u.full_name, u.email, u.phone, u.resume_url
      FROM job_applications ja
      JOIN users u ON ja.user_id = u.id
      WHERE ja.job_id = ${jobId}
      ORDER BY ja.applied_at DESC
    `;

    res.json(result);
  } catch (error) {
    console.error('Get applications error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update application status
router.put('/:id/applications/:applicationId', async (req, res) => {
  try {
    const { applicationId } = req.params;
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({ error: 'Status is required' });
    }

    const result = await sql`
      UPDATE job_applications 
      SET status = ${status}, updated_at = CURRENT_TIMESTAMP 
      WHERE id = ${applicationId} 
      RETURNING *
    `;

    if (result.length === 0) {
      return res.status(404).json({ error: 'Application not found' });
    }

    res.json({
      message: 'Application status updated',
      application: result[0]
    });
  } catch (error) {
    console.error('Update application status error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
