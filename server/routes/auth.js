const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const sql = require('../config/database');

// Job Seeker Registration
router.post('/jobseeker/register', async (req, res) => {
  try {
    const { fullName, email, password, phone } = req.body;

    if (!fullName || !email || !password) {
      return res.status(400).json({ error: 'All required fields must be provided' });
    }

    // Check database connection
    if (!sql || typeof sql !== 'function') {
      console.error('Database connection not available');
      return res.status(500).json({ error: 'Database connection error. Please check your database configuration.' });
    }

    // Check if user already exists
    let existingUser;
    try {
      existingUser = await sql`
        SELECT id FROM users WHERE email = ${email}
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

    if (existingUser.length > 0) {
      return res.status(400).json({ error: 'User already exists' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Insert new user
    const result = await sql`
      INSERT INTO users (full_name, email, password, phone, role)
      VALUES (${fullName}, ${email}, ${hashedPassword}, ${phone}, 'jobseeker')
      RETURNING id, full_name, email, role, created_at
    `;

    const user = result[0];

    res.status(201).json({
      message: 'User registered successfully',
      user: {
        id: user.id,
        fullName: user.full_name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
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

// Job Seeker Login
router.post('/jobseeker/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    // Find user
    const result = await sql`
      SELECT id, full_name, email, password, role FROM users WHERE email = ${email} AND role = 'jobseeker'
    `;

    if (result.length === 0) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const user = result[0];

    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.password);

    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    res.json({
      message: 'Login successful',
      user: {
        id: user.id,
        fullName: user.full_name,
        email: user.email,
        role: user.role
      },
      token: 'mock-jwt-token-' + user.id // In production, use JWT
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Change Password - Job Seeker
router.post('/jobseeker/change-password', async (req, res) => {
  try {
    const { userId, currentPassword, newPassword } = req.body;

    if (!userId || !currentPassword || !newPassword) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ error: 'New password must be at least 6 characters long' });
    }

    // Get user and verify current password
    const userResult = await sql`
      SELECT password FROM users WHERE id = ${userId} AND role = 'jobseeker'
    `;

    if (userResult.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    const user = userResult[0];
    const isValidPassword = await bcrypt.compare(currentPassword, user.password);

    if (!isValidPassword) {
      return res.status(401).json({ error: 'Current password is incorrect' });
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Update password
    await sql`
      UPDATE users SET password = ${hashedPassword}, updated_at = CURRENT_TIMESTAMP WHERE id = ${userId}
    `;

    res.json({ message: 'Password changed successfully' });
  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Employer Registration
router.post('/employer/register', async (req, res) => {
  try {
    const { companyName, email, password, phone, website } = req.body;

    if (!companyName || !email || !password) {
      return res.status(400).json({ error: 'All required fields must be provided' });
    }

    // Check database connection
    if (!sql || typeof sql !== 'function') {
      console.error('Database connection not available');
      return res.status(500).json({ error: 'Database connection error. Please check your database configuration.' });
    }

    // Check if employer already exists
    let existingEmployer;
    try {
      existingEmployer = await sql`
        SELECT id FROM employers WHERE email = ${email}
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

    if (existingEmployer.length > 0) {
      return res.status(400).json({ error: 'Employer already exists' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Insert new employer
    const result = await sql`
      INSERT INTO employers (company_name, email, password, phone, website, role)
      VALUES (${companyName}, ${email}, ${hashedPassword}, ${phone}, ${website}, 'employer')
      RETURNING id, company_name, email, role, created_at
    `;

    const employer = result[0];

    res.status(201).json({
      message: 'Employer registered successfully',
      employer: {
        id: employer.id,
        companyName: employer.company_name,
        email: employer.email,
        role: employer.role
      }
    });
  } catch (error) {
    console.error('Employer registration error:', error);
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

// Employer Login
router.post('/employer/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    // Check if database connection is available
    if (!sql || typeof sql !== 'function') {
      console.error('Database connection not available');
      return res.status(500).json({ error: 'Database connection error. Please check your database configuration.' });
    }

    // Find employer
    let result;
    try {
      result = await sql`
        SELECT id, company_name, email, password, role FROM employers WHERE email = ${email} AND role = 'employer'
      `;
    } catch (dbError) {
      console.error('Database query error:', dbError);
      // Check if it's a table doesn't exist error
      if (dbError.message && dbError.message.includes('does not exist')) {
        return res.status(500).json({ 
          error: 'Database not initialized. Please run: cd server && npm run db:init' 
        });
      }
      throw dbError;
    }

    if (result.length === 0) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const employer = result[0];

    // Verify password
    const isValidPassword = await bcrypt.compare(password, employer.password);

    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    res.json({
      message: 'Login successful',
      employer: {
        id: employer.id,
        companyName: employer.company_name,
        email: employer.email,
        role: employer.role
      },
      token: 'mock-jwt-token-' + employer.id
    });
  } catch (error) {
    console.error('Employer login error:', error);
    console.error('Error details:', error.message, error.stack);
    res.status(500).json({ 
      error: 'Internal server error',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Change Password - Employer
router.post('/employer/change-password', async (req, res) => {
  try {
    const { employerId, currentPassword, newPassword } = req.body;

    if (!employerId || !currentPassword || !newPassword) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ error: 'New password must be at least 6 characters long' });
    }

    // Get employer and verify current password
    const employerResult = await sql`
      SELECT password FROM employers WHERE id = ${employerId} AND role = 'employer'
    `;

    if (employerResult.length === 0) {
      return res.status(404).json({ error: 'Employer not found' });
    }

    const employer = employerResult[0];
    const isValidPassword = await bcrypt.compare(currentPassword, employer.password);

    if (!isValidPassword) {
      return res.status(401).json({ error: 'Current password is incorrect' });
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Update password
    await sql`
      UPDATE employers SET password = ${hashedPassword}, updated_at = CURRENT_TIMESTAMP WHERE id = ${employerId}
    `;

    res.json({ message: 'Password changed successfully' });
  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Forgot Password - Job Seeker (Request Reset)
router.post('/jobseeker/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ error: 'Email is required' });
    }

    // Check if user exists
    const userResult = await sql`
      SELECT id, email, full_name FROM users WHERE email = ${email} AND role = 'jobseeker'
    `;

    // Always return success to prevent email enumeration
    if (userResult.length === 0) {
      return res.json({ 
        message: 'If an account with that email exists, a password reset link has been sent.' 
      });
    }

    const user = userResult[0];

    // Generate reset token
    const resetToken = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + 1); // Token expires in 1 hour

    // Delete any existing tokens for this email
    await sql`
      DELETE FROM password_reset_tokens 
      WHERE email = ${email} AND user_type = 'jobseeker'
    `;

    // Save reset token
    await sql`
      INSERT INTO password_reset_tokens (email, token, user_type, expires_at)
      VALUES (${email}, ${resetToken}, 'jobseeker', ${expiresAt})
    `;

    // In production, send email with reset link
    // For now, we'll return the token in development (remove in production)
    const resetLink = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/jobseeker/reset-password?token=${resetToken}`;
    
    console.log(`Password reset link for ${email}: ${resetLink}`);

    res.json({ 
      message: 'If an account with that email exists, a password reset link has been sent.',
      // Remove this in production - only for development
      ...(process.env.NODE_ENV !== 'production' && { resetLink, token: resetToken })
    });
  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Reset Password - Job Seeker
router.post('/jobseeker/reset-password', async (req, res) => {
  try {
    const { token, newPassword } = req.body;

    if (!token || !newPassword) {
      return res.status(400).json({ error: 'Token and new password are required' });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters long' });
    }

    // Find valid token
    const tokenResult = await sql`
      SELECT * FROM password_reset_tokens 
      WHERE token = ${token} 
        AND user_type = 'jobseeker' 
        AND used = false 
        AND expires_at > CURRENT_TIMESTAMP
    `;

    if (tokenResult.length === 0) {
      return res.status(400).json({ error: 'Invalid or expired reset token' });
    }

    const resetToken = tokenResult[0];

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Update user password
    await sql`
      UPDATE users 
      SET password = ${hashedPassword}, updated_at = CURRENT_TIMESTAMP 
      WHERE email = ${resetToken.email} AND role = 'jobseeker'
    `;

    // Mark token as used
    await sql`
      UPDATE password_reset_tokens 
      SET used = true 
      WHERE token = ${token}
    `;

    res.json({ message: 'Password reset successfully' });
  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Forgot Password - Employer (Request Reset)
router.post('/employer/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ error: 'Email is required' });
    }

    // Check if employer exists
    const employerResult = await sql`
      SELECT id, email, company_name FROM employers WHERE email = ${email} AND role = 'employer'
    `;

    // Always return success to prevent email enumeration
    if (employerResult.length === 0) {
      return res.json({ 
        message: 'If an account with that email exists, a password reset link has been sent.' 
      });
    }

    const employer = employerResult[0];

    // Generate reset token
    const resetToken = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + 1); // Token expires in 1 hour

    // Delete any existing tokens for this email
    await sql`
      DELETE FROM password_reset_tokens 
      WHERE email = ${email} AND user_type = 'employer'
    `;

    // Save reset token
    await sql`
      INSERT INTO password_reset_tokens (email, token, user_type, expires_at)
      VALUES (${email}, ${resetToken}, 'employer', ${expiresAt})
    `;

    // In production, send email with reset link
    // For now, we'll return the token in development (remove in production)
    const resetLink = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/employer/reset-password?token=${resetToken}`;
    
    console.log(`Password reset link for ${email}: ${resetLink}`);

    res.json({ 
      message: 'If an account with that email exists, a password reset link has been sent.',
      // Remove this in production - only for development
      ...(process.env.NODE_ENV !== 'production' && { resetLink, token: resetToken })
    });
  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Reset Password - Employer
router.post('/employer/reset-password', async (req, res) => {
  try {
    const { token, newPassword } = req.body;

    if (!token || !newPassword) {
      return res.status(400).json({ error: 'Token and new password are required' });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters long' });
    }

    // Find valid token
    const tokenResult = await sql`
      SELECT * FROM password_reset_tokens 
      WHERE token = ${token} 
        AND user_type = 'employer' 
        AND used = false 
        AND expires_at > CURRENT_TIMESTAMP
    `;

    if (tokenResult.length === 0) {
      return res.status(400).json({ error: 'Invalid or expired reset token' });
    }

    const resetToken = tokenResult[0];

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Update employer password
    await sql`
      UPDATE employers 
      SET password = ${hashedPassword}, updated_at = CURRENT_TIMESTAMP 
      WHERE email = ${resetToken.email} AND role = 'employer'
    `;

    // Mark token as used
    await sql`
      UPDATE password_reset_tokens 
      SET used = true 
      WHERE token = ${token}
    `;

    res.json({ message: 'Password reset successfully' });
  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
