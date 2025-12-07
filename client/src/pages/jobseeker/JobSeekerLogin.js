import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authAPI } from '../../services/api';
import GoogleSignInButton from '../../components/GoogleSignInButton';
import './JobSeekerAuth.css';

const JobSeekerLogin = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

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
    setLoading(true);

    try {
      const response = await authAPI.loginJobSeeker({
        email: formData.email,
        password: formData.password
      });

      // Store user info in localStorage
      localStorage.setItem('user', JSON.stringify(response.user));
      localStorage.setItem('token', response.token || '');
      
      // Dispatch custom event to update navbar
      window.dispatchEvent(new Event('authChange'));
      
      // Redirect to dashboard
      navigate('/jobseeker/dashboard');
    } catch (err) {
      setError(err.message || 'Invalid email or password');
      console.error('Login error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="page-header">
        <div className="container">
          <h1>Welcome Back!</h1>
          <p>Sign in to your job seeker account</p>
        </div>
      </div>

      <div className="section">
        <div className="container">
          <div className="form-container">
            <div className="form-card">
              <h2 className="form-title">Sign In</h2>
              <p className="form-subtitle">Access your dashboard and continue your job search</p>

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
                    value={formData.email}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="input-group">
                  <label className="input-label">
                    <i className="fas fa-lock"></i> Password
                  </label>
                  <input
                    type="password"
                    name="password"
                    className="input-field"
                    placeholder="Enter your password"
                    value={formData.password}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="form-options">
                  <label className="checkbox-label">
                    <input type="checkbox" />
                    <span>Remember me</span>
                  </label>
                  <Link to="/jobseeker/forgot-password" className="forgot-password">Forgot password?</Link>
                </div>

                <button 
                  type="submit" 
                  className="btn btn-primary btn-block"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <i className="fas fa-spinner fa-spin"></i>
                      Signing In...
                    </>
                  ) : (
                    <>
                      <i className="fas fa-sign-in-alt"></i>
                      Sign In
                    </>
                  )}
                </button>

                <div className="form-divider">
                  <span>or</span>
                </div>

                <GoogleSignInButton
                  onSuccess={async (idToken) => {
                    try {
                      const response = await authAPI.googleSignInJobSeeker(idToken);
                      
                      // Store user info in localStorage
                      localStorage.setItem('user', JSON.stringify(response.user));
                      localStorage.setItem('token', response.token || '');
                      
                      // Dispatch custom event to update navbar
                      window.dispatchEvent(new Event('authChange'));
                      
                      // Redirect to dashboard
                      navigate('/jobseeker/dashboard');
                    } catch (err) {
                      setError(err.message || 'Google sign-in failed');
                      console.error('Google sign-in error:', err);
                    }
                  }}
                  onError={(error) => {
                    setError(error.message || 'Google sign-in failed');
                    console.error('Google sign-in error:', error);
                  }}
                />

                <p className="form-footer">
                  Don't have an account? <Link to="/jobseeker/register">Sign up here</Link>
                </p>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default JobSeekerLogin;

