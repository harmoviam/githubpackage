const express = require('express');
const router = express.Router();
const multer = require('multer');
const ResumeParser = require('../utils/resumeParser');
const sql = require('../config/database');
const path = require('path');
const fs = require('fs');

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadDir = path.join(__dirname, '../uploads/resumes');
    // Create directory if it doesn't exist
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    // Generate unique filename: userId_timestamp_originalname
    const userId = req.params.id || 'unknown';
    const timestamp = Date.now();
    const ext = path.extname(file.originalname);
    const name = path.basename(file.originalname, ext);
    cb(null, `${userId}_${timestamp}_${name}${ext}`);
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  },
  fileFilter: function (req, file, cb) {
    // Accept PDF and Word documents
    const allowedMimes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ];
    
    if (allowedMimes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only PDF and Word documents are allowed.'));
    }
  }
});

/**
 * POST /api/resume/:id/parse
 * Upload and parse resume file
 */
router.post('/:id/parse', upload.single('resume'), async (req, res) => {
  try {
    const { id } = req.params;

    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    // Read file buffer
    const fileBuffer = fs.readFileSync(req.file.path);
    const mimeType = req.file.mimetype;

    // Parse resume
    const parsedData = await ResumeParser.parseResume(fileBuffer, mimeType);

    // Generate file URL (in production, upload to cloud storage)
    const fileUrl = `/uploads/resumes/${path.basename(req.file.path)}`;

    // Update user's resume_url in database
    try {
      await sql`
        UPDATE users 
        SET resume_url = ${fileUrl}, updated_at = CURRENT_TIMESTAMP 
        WHERE id = ${id}
      `;
    } catch (dbError) {
      console.error('Database update error:', dbError);
      // Continue even if DB update fails
    }

    // Return parsed data
    res.json({
      success: true,
      message: 'Resume parsed successfully',
      data: parsedData,
      resumeUrl: fileUrl,
      fileName: req.file.originalname
    });

  } catch (error) {
    console.error('Resume parsing error:', error);
    
    // Clean up uploaded file if parsing failed
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }

    res.status(500).json({
      error: 'Failed to parse resume',
      message: error.message
    });
  }
});

/**
 * POST /api/resume/:id/upload
 * Upload resume file without parsing (simple upload)
 */
router.post('/:id/upload', upload.single('resume'), async (req, res) => {
  try {
    const { id } = req.params;

    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const fileUrl = `/uploads/resumes/${path.basename(req.file.path)}`;

    // Update user's resume_url in database
    try {
      await sql`
        UPDATE users 
        SET resume_url = ${fileUrl}, updated_at = CURRENT_TIMESTAMP 
        WHERE id = ${id}
      `;
    } catch (dbError) {
      console.error('Database update error:', dbError);
      return res.status(500).json({ error: 'Failed to update database' });
    }

    res.json({
      success: true,
      message: 'Resume uploaded successfully',
      resumeUrl: fileUrl,
      fileName: req.file.originalname
    });

  } catch (error) {
    console.error('Resume upload error:', error);
    
    // Clean up uploaded file if upload failed
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }

    res.status(500).json({
      error: 'Failed to upload resume',
      message: error.message
    });
  }
});

/**
 * GET /api/resume/:id
 * Get user's resume URL
 */
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const result = await sql`
      SELECT resume_url FROM users WHERE id = ${id}
    `;

    if (result.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({
      resumeUrl: result[0].resume_url || null
    });

  } catch (error) {
    console.error('Get resume error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * DELETE /api/resume/:id
 * Delete user's resume
 */
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    // Get current resume URL
    const result = await sql`
      SELECT resume_url FROM users WHERE id = ${id}
    `;

    if (result.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    const resumeUrl = result[0].resume_url;

    // Delete file if exists
    if (resumeUrl) {
      const filePath = path.join(__dirname, '..', resumeUrl);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }

    // Update database
    await sql`
      UPDATE users 
      SET resume_url = NULL, updated_at = CURRENT_TIMESTAMP 
      WHERE id = ${id}
    `;

    res.json({
      success: true,
      message: 'Resume deleted successfully'
    });

  } catch (error) {
    console.error('Delete resume error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;

