import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { authAPI } from '../../services/api';
import '../jobseeker/JobSeekerAuth.css';

const ResetPassword = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');

  const [formData, setFormData] = useState({
    newPassword: '',
    confirmPassword: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (!token) {
      setError('Invalid reset link. Please request a new password reset.');
    }
  }, [token]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!token) {
      setError('Invalid reset link');
      return;
    }

    if (formData.newPassword !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (formData.newPassword.length < 6) {
      setError('Password must be at least 6 characters long');
      return;
    }

    setLoading(true);

    try {
      await authAPI.resetPasswordEmployer({
        token,
        newPassword: formData.newPassword
      });
      setSuccess(true);
      setTimeout(() => {
        navigate('/employer/login');
      }, 2000);
    } catch (err) {
      setError(err.message || 'Failed to reset password. The link may have expired.');
      console.error('Reset password error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="page-header">
        <div className="container">
          <h1>Reset Password</h1>
          <p>Enter your new password</p>
        </div>
      </div>

      <div className="section">
        <div className="container">
          <div className="form-container">
            <div className="form-card">
              <h2 className="form-title">Set New Password</h2>
              <p className="form-subtitle">Choose a strong password for your account</p>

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
                    <i className="fas fa-check-circle"></i> Password reset successfully! Redirecting to login...
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit}>
                  <div className="input-group">
                    <label className="input-label">
                      <i className="fas fa-lock"></i> New Password
                    </label>
                    <input
                      type="password"
                      name="newPassword"
                      className="input-field"
                      placeholder="Enter new password (min. 6 characters)"
                      value={formData.newPassword}
                      onChange={handleChange}
                      required
                      minLength={6}
                    />
                  </div>

                  <div className="input-group">
                    <label className="input-label">
                      <i className="fas fa-lock"></i> Confirm Password
                    </label>
                    <input
                      type="password"
                      name="confirmPassword"
                      className="input-field"
                      placeholder="Confirm new password"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      required
                      minLength={6}
                    />
                  </div>

                  <button 
                    type="submit" 
                    className="btn btn-primary btn-block"
                    disabled={loading || !token}
                  >
                    {loading ? (
                      <>
                        <i className="fas fa-spinner fa-spin"></i>
                        Resetting...
                      </>
                    ) : (
                      <>
                        <i className="fas fa-key"></i>
                        Reset Password
                      </>
                    )}
                  </button>

                  <p className="form-footer">
                    <Link to="/employer/login">Back to Login</Link>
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

export default ResetPassword;

