import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { authAPI } from '../../services/api';
import './JobSeekerAuth.css';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [resetLink, setResetLink] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await authAPI.forgotPasswordJobSeeker({ email });
      setSuccess(true);
      // In development, show the reset link
      if (response.resetLink) {
        setResetLink(response.resetLink);
      }
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.');
      console.error('Forgot password error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="page-header">
        <div className="container">
          <h1>Forgot Password</h1>
          <p>Enter your email to receive a password reset link</p>
        </div>
      </div>

      <div className="section">
        <div className="container">
          <div className="form-container">
            <div className="form-card">
              <h2 className="form-title">Reset Your Password</h2>
              <p className="form-subtitle">We'll send you a link to reset your password</p>

              {error && (
                <div className="alert alert-error" style={{ 
                  padding: '1rem', 
                  background: '#fee', 
                  color: '#c33', 
                  borderRadius: '0.5rem', 
                  marginBottom: '1rem' 
                }}>
                  <i className="fas fa-exclamation-circle"></i> {error}
                </div>
              )}

              {success ? (
                <div>
                  <div className="alert alert-success" style={{ 
                    padding: '1rem', 
                    background: '#efe', 
                    color: '#3c3', 
                    borderRadius: '0.5rem', 
                    marginBottom: '1rem' 
                  }}>
                    <i className="fas fa-check-circle"></i> {success && 'Password reset link has been sent to your email!'}
                  </div>
                  
                  {resetLink && (
                    <div style={{ 
                      padding: '1rem', 
                      background: '#f5f5f5', 
                      borderRadius: '0.5rem', 
                      marginBottom: '1rem',
                      wordBreak: 'break-all'
                    }}>
                      <strong>Development Mode - Reset Link:</strong>
                      <br />
                      <a href={resetLink} style={{ color: '#0066cc' }}>{resetLink}</a>
                    </div>
                  )}

                  <p className="form-footer">
                    <Link to="/jobseeker/login">Back to Login</Link>
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmit}>
                  <div className="input-group">
                    <label className="input-label">
                      <i className="fas fa-envelope"></i> Email Address
                    </label>
                    <input
                      type="email"
                      name="email"
                      className="input-field"
                      placeholder="your.email@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>

                  <button 
                    type="submit" 
                    className="btn btn-primary btn-block"
                    disabled={loading}
                  >
                    {loading ? (
                      <>
                        <i className="fas fa-spinner fa-spin"></i>
                        Sending...
                      </>
                    ) : (
                      <>
                        <i className="fas fa-paper-plane"></i>
                        Send Reset Link
                      </>
                    )}
                  </button>

                  <p className="form-footer">
                    Remember your password? <Link to="/jobseeker/login">Sign in here</Link>
                  </p>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;

