const express = require('express');
const router = express.Router();
const { OAuth2Client } = require('google-auth-library');
const sql = require('../config/database');
const bcrypt = require('bcryptjs');

// Initialize Google OAuth client
const client = new OAuth2Client(
  process.env.GOOGLE_CLIENT_ID,
  process.env.GOOGLE_CLIENT_SECRET,
  process.env.GOOGLE_REDIRECT_URI || `${process.env.FRONTEND_URL || 'http://localhost:3000'}/auth/google/callback`
);

// Verify Google ID token
async function verifyGoogleToken(token) {
  try {
    const ticket = await client.verifyIdToken({
      idToken: token,
      audience: process.env.GOOGLE_CLIENT_ID,
    });
    const payload = ticket.getPayload();
    return {
      googleId: payload.sub,
      email: payload.email,
      name: payload.name,
      picture: payload.picture,
      emailVerified: payload.email_verified,
    };
  } catch (error) {
    console.error('Error verifying Google token:', error);
    throw new Error('Invalid Google token');
  }
}

// Google Sign-In for Job Seeker
router.post('/jobseeker/google', async (req, res) => {
  try {
    const { idToken } = req.body;

    if (!idToken) {
      return res.status(400).json({ error: 'Google ID token is required' });
    }

    // Verify Google token
    const googleUser = await verifyGoogleToken(idToken);

    if (!googleUser.emailVerified) {
      return res.status(400).json({ error: 'Google email is not verified' });
    }

    // Check if user exists by google_id
    let userResult = await sql`
      SELECT id, full_name, email, role, google_id FROM users 
      WHERE google_id = ${googleUser.googleId} AND role = 'jobseeker'
    `;

    let user;

    if (userResult.length > 0) {
      // User exists with Google account
      user = userResult[0];
    } else {
      // Check if user exists by email (account linking)
      const emailResult = await sql`
        SELECT id, full_name, email, role, google_id FROM users 
        WHERE email = ${googleUser.email} AND role = 'jobseeker'
      `;

      if (emailResult.length > 0) {
        // Link Google account to existing user
        await sql`
          UPDATE users 
          SET google_id = ${googleUser.googleId}, updated_at = CURRENT_TIMESTAMP
          WHERE id = ${emailResult[0].id}
        `;
        user = { ...emailResult[0], google_id: googleUser.googleId };
      } else {
        // Create new user with Google account
        const insertResult = await sql`
          INSERT INTO users (full_name, email, google_id, role, password)
          VALUES (${googleUser.name}, ${googleUser.email}, ${googleUser.googleId}, 'jobseeker', NULL)
          RETURNING id, full_name, email, role, google_id, created_at
        `;
        user = insertResult[0];
      }
    }

    res.json({
      message: 'Google sign-in successful',
      user: {
        id: user.id,
        fullName: user.full_name,
        email: user.email,
        role: user.role,
      },
      token: 'mock-jwt-token-' + user.id, // In production, use JWT
    });
  } catch (error) {
    console.error('Google sign-in error:', error);
    res.status(500).json({
      error: 'Google sign-in failed',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
});

// Google Sign-In for Employer
router.post('/employer/google', async (req, res) => {
  try {
    const { idToken } = req.body;

    if (!idToken) {
      return res.status(400).json({ error: 'Google ID token is required' });
    }

    // Verify Google token
    const googleUser = await verifyGoogleToken(idToken);

    if (!googleUser.emailVerified) {
      return res.status(400).json({ error: 'Google email is not verified' });
    }

    // Check if employer exists by google_id
    let employerResult = await sql`
      SELECT id, company_name, email, role, google_id FROM employers 
      WHERE google_id = ${googleUser.googleId} AND role = 'employer'
    `;

    let employer;

    if (employerResult.length > 0) {
      // Employer exists with Google account
      employer = employerResult[0];
    } else {
      // Check if employer exists by email (account linking)
      const emailResult = await sql`
        SELECT id, company_name, email, role, google_id FROM employers 
        WHERE email = ${googleUser.email} AND role = 'employer'
      `;

      if (emailResult.length > 0) {
        // Link Google account to existing employer
        await sql`
          UPDATE employers 
          SET google_id = ${googleUser.googleId}, updated_at = CURRENT_TIMESTAMP
          WHERE id = ${emailResult[0].id}
        `;
        employer = { ...emailResult[0], google_id: googleUser.googleId };
      } else {
        // Create new employer with Google account
        // Use name as company_name for now (employer can update later)
        const insertResult = await sql`
          INSERT INTO employers (company_name, email, google_id, role, password)
          VALUES (${googleUser.name || 'Company'}, ${googleUser.email}, ${googleUser.googleId}, 'employer', NULL)
          RETURNING id, company_name, email, role, google_id, created_at
        `;
        employer = insertResult[0];
      }
    }

    res.json({
      message: 'Google sign-in successful',
      employer: {
        id: employer.id,
        companyName: employer.company_name,
        email: employer.email,
        role: employer.role,
      },
      token: 'mock-jwt-token-' + employer.id, // In production, use JWT
    });
  } catch (error) {
    console.error('Google sign-in error:', error);
    res.status(500).json({
      error: 'Google sign-in failed',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
});

module.exports = router;

