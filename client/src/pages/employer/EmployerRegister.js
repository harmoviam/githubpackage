import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authAPI } from '../../services/api';
import GoogleSignInButton from '../../components/GoogleSignInButton';
import '../jobseeker/JobSeekerAuth.css';

const EmployerRegister = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    companyName: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    website: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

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
    setSuccess(false);

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters long');
      return;
    }

    setLoading(true);

    try {
      const response = await authAPI.registerEmployer({
        companyName: formData.companyName,
        email: formData.email,
        password: formData.password,
        phone: formData.phone || undefined,
        website: formData.website || undefined
      });

      setSuccess(true);
      localStorage.setItem('employer', JSON.stringify(response.employer));
      localStorage.setItem('token', response.token || '');
      
      // Dispatch custom event to update navbar
      window.dispatchEvent(new Event('authChange'));
      
      setTimeout(() => {
        navigate('/employer/dashboard');
      }, 1000);
    } catch (err) {
      setError(err.message || 'Registration failed. Please try again.');
      console.error('Registration error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="page-header">
        <div className="container">
          <h1>Post Jobs & Find Talent</h1>
          <p>Create your employer account to start hiring</p>
        </div>
      </div>

      <div className="section">
        <div className="container">
          <div className="form-container">
            <div className="form-card">
              <h2 className="form-title">Employer Sign Up</h2>
              <p className="form-subtitle">Join thousands of companies finding great talent</p>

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

              {success && (
                <div className="alert alert-success" style={{ 
                  padding: '1rem', 
                  background: '#efe', 
                  color: '#3c3', 
                  borderRadius: '0.5rem', 
                  marginBottom: '1rem' 
                }}>
                  <i className="fas fa-check-circle"></i> Account created successfully! Redirecting...
                </div>
              )}

              <form onSubmit={handleSubmit}>
                <div className="input-group">
                  <label className="input-label">
                    <i className="fas fa-building"></i> Company Name
                  </label>
                  <input
                    type="text"
                    name="companyName"
                    className="input-field"
                    placeholder="Your Company Inc."
                    value={formData.companyName}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="input-group">
                  <label className="input-label">
                    <i className="fas fa-envelope"></i> Email Address
                  </label>
                  <input
                    type="email"
                    name="email"
                    className="input-field"
                    placeholder="company@example.com"
                    value={formData.email}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="input-group">
                  <label className="input-label">
                    <i className="fas fa-phone"></i> Phone Number
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    className="input-field"
                    placeholder="+1 (555) 123-4567"
                    value={formData.phone}
                    onChange={handleChange}
                  />
                </div>

                <div className="input-group">
                  <label className="input-label">
                    <i className="fas fa-globe"></i> Website
                  </label>
                  <input
                    type="url"
                    name="website"
                    className="input-field"
                    placeholder="https://www.yourcompany.com"
                    value={formData.website}
                    onChange={handleChange}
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
                    placeholder="Create a strong password"
                    value={formData.password}
                    onChange={handleChange}
                    required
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
                    placeholder="Confirm your password"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="form-options">
                  <label className="checkbox-label">
                    <input type="checkbox" required />
                    <span>I agree to the <Link to="#">Terms of Service</Link> and <Link to="#">Privacy Policy</Link></span>
                  </label>
                </div>

                <button 
                  type="submit" 
                  className="btn btn-primary btn-block"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <i className="fas fa-spinner fa-spin"></i>
                      Creating Account...
                    </>
                  ) : (
                    <>
                      <i className="fas fa-building"></i>
                      Create Employer Account
                    </>
                  )}
                </button>

                <div className="form-divider">
                  <span>or</span>
                </div>

                <GoogleSignInButton
                  text="Sign up with Google"
                  onSuccess={async (idToken) => {
                    try {
                      const response = await authAPI.googleSignInEmployer(idToken);
                      
                      // Store employer info in localStorage
                      localStorage.setItem('employer', JSON.stringify(response.employer));
                      localStorage.setItem('token', response.token || '');
                      
                      // Dispatch custom event to update navbar
                      window.dispatchEvent(new Event('authChange'));
                      
                      // Redirect to dashboard
                      navigate('/employer/dashboard');
                    } catch (err) {
                      setError(err.message || 'Google sign-up failed');
                      console.error('Google sign-up error:', err);
                    }
                  }}
                  onError={(error) => {
                    setError(error.message || 'Google sign-up failed');
                    console.error('Google sign-up error:', error);
                  }}
                />

                <p className="form-footer">
                  Already have an account? <Link to="/employer/login">Sign in here</Link>
                </p>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmployerRegister;

