import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { authAPI, employersAPI } from '../../services/api';
import './EmployerProfile.css';

const EmployerProfile = () => {
  const navigate = useNavigate();
  const [employer, setEmployer] = useState(null);
  const [activeTab, setActiveTab] = useState('company');
  const [formData, setFormData] = useState({
    companyName: 'Tech Innovations Inc.',
    email: 'contact@techinnovations.com',
    phone: '+1 (555) 123-4567',
    website: 'https://www.techinnovations.com',
    industry: 'Technology',
    location: 'San Francisco, CA',
    about: 'We are a leading technology company focused on innovation and excellence.',
    logo: null
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordError, setPasswordError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    const employerData = localStorage.getItem('employer');
    if (employerData) {
      const parsedEmployer = JSON.parse(employerData);
      setEmployer(parsedEmployer);
      setFormData(prev => ({
        ...prev,
        companyName: parsedEmployer.companyName || prev.companyName,
        email: parsedEmployer.email || prev.email
      }));
    }
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleFileChange = (e) => {
    setFormData({
      ...formData,
      logo: e.target.files[0]
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    
    if (!employer || !employer.id) {
      setError('Please login as an employer to update your profile');
      return;
    }

    setLoading(true);

    try {
      const profileData = {
        companyName: formData.companyName,
        email: formData.email,
        phone: formData.phone || '',
        website: formData.website || '',
        industry: formData.industry || '',
        location: formData.location || '',
        about: formData.about || ''
      };

      const response = await employersAPI.updateProfile(employer.id, profileData);

      setSuccess('Profile updated successfully!');
      
      // Update employer data in localStorage
      if (response.employer) {
        const updatedEmployer = {
          ...employer,
          companyName: response.employer.company_name || response.employer.companyName || formData.companyName,
          email: response.employer.email || formData.email
        };
        localStorage.setItem('employer', JSON.stringify(updatedEmployer));
        setEmployer(updatedEmployer);
        
        // Update form data with saved values
        setFormData(prev => ({
          ...prev,
          companyName: response.employer.company_name || response.employer.companyName || prev.companyName,
          email: response.employer.email || prev.email,
          phone: response.employer.phone || prev.phone,
          website: response.employer.website || prev.website,
          industry: response.employer.industry || prev.industry,
          location: response.employer.location || prev.location,
          about: response.employer.about || prev.about
        }));
        
        // Dispatch event to update navbar
        window.dispatchEvent(new Event('authChange'));
      }

      // Clear success message after 3 seconds
      setTimeout(() => {
        setSuccess('');
      }, 3000);
    } catch (err) {
      setError(err.message || 'Failed to update profile. Please try again.');
      console.error('Update profile error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordChange = (e) => {
    setPasswordData({
      ...passwordData,
      [e.target.name]: e.target.value
    });
    setPasswordError('');
    setPasswordSuccess('');
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPasswordError('');
    setPasswordSuccess('');

    if (!passwordData.currentPassword || !passwordData.newPassword || !passwordData.confirmPassword) {
      setPasswordError('All fields are required');
      return;
    }

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setPasswordError('New passwords do not match');
      return;
    }

    if (passwordData.newPassword.length < 6) {
      setPasswordError('New password must be at least 6 characters long');
      return;
    }

    if (!employer || !employer.id) {
      setPasswordError('Employer not logged in');
      return;
    }

    setPasswordLoading(true);

    try {
      await authAPI.changePasswordEmployer({
        employerId: employer.id,
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword
      });

      setPasswordSuccess('Password changed successfully');
      setPasswordData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      });
    } catch (err) {
      setPasswordError(err.message || 'Failed to change password');
    } finally {
      setPasswordLoading(false);
    }
  };

  const handleSignOut = () => {
    localStorage.removeItem('employer');
    localStorage.removeItem('token');
    
    // Dispatch custom event to update navbar
    window.dispatchEvent(new Event('authChange'));
    
    navigate('/employer/login');
  };

  return (
    <div className="employer-profile-page">
      <div className="page-header">
        <div className="container">
          <h1>Company Profile</h1>
          <p>Manage your company information and branding</p>
        </div>
      </div>

      <div className="section">
        <div className="container">
          <div className="form-container" style={{ maxWidth: '800px' }}>
            <div className="profile-tabs" style={{ marginBottom: '2rem', display: 'flex', gap: '1rem', borderBottom: '2px solid #e0e0e0' }}>
              <button
                className={`tab-button ${activeTab === 'company' ? 'active' : ''}`}
                onClick={() => setActiveTab('company')}
                style={{
                  padding: '0.75rem 1.5rem',
                  border: 'none',
                  background: 'transparent',
                  cursor: 'pointer',
                  borderBottom: activeTab === 'company' ? '2px solid #6366f1' : '2px solid transparent',
                  color: activeTab === 'company' ? '#6366f1' : '#666',
                  fontWeight: activeTab === 'company' ? '600' : '400'
                }}
              >
                <i className="fas fa-building"></i> Company Info
              </button>
              <button
                className={`tab-button ${activeTab === 'settings' ? 'active' : ''}`}
                onClick={() => setActiveTab('settings')}
                style={{
                  padding: '0.75rem 1.5rem',
                  border: 'none',
                  background: 'transparent',
                  cursor: 'pointer',
                  borderBottom: activeTab === 'settings' ? '2px solid #6366f1' : '2px solid transparent',
                  color: activeTab === 'settings' ? '#6366f1' : '#666',
                  fontWeight: activeTab === 'settings' ? '600' : '400'
                }}
              >
                <i className="fas fa-cog"></i> Settings
              </button>
            </div>

            {activeTab === 'company' && (
              <form onSubmit={handleSubmit}>
                {error && (
                  <div className="alert alert-error" style={{ 
                    padding: '0.75rem 1rem', 
                    marginBottom: '1rem', 
                    background: '#fee', 
                    color: '#c33', 
                    borderRadius: '8px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem'
                  }}>
                    <i className="fas fa-exclamation-circle"></i> {error}
                  </div>
                )}
                
                {success && (
                  <div className="alert alert-success" style={{ 
                    padding: '0.75rem 1rem', 
                    marginBottom: '1rem', 
                    background: '#efe', 
                    color: '#3c3', 
                    borderRadius: '8px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem'
                  }}>
                    <i className="fas fa-check-circle"></i> {success}
                  </div>
                )}

                <div className="profile-section card">
                  <h2 className="section-heading">Company Information</h2>
                
                <div className="logo-upload-section">
                  <div className="logo-preview">
                    {formData.logo ? (
                      <img src={URL.createObjectURL(formData.logo)} alt="Company Logo" />
                    ) : (
                      <div className="logo-placeholder">
                        <i className="fas fa-building"></i>
                      </div>
                    )}
                  </div>
                  <div className="logo-upload">
                    <label className="btn btn-outline">
                      <i className="fas fa-upload"></i> Upload Logo
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleFileChange}
                        className="file-input"
                      />
                    </label>
                    <p className="upload-hint">Recommended: 200x200px, PNG or JPG</p>
                  </div>
                </div>

                <div className="grid grid-2">
                  <div className="input-group">
                    <label className="input-label">Company Name</label>
                    <input
                      type="text"
                      name="companyName"
                      className="input-field"
                      value={formData.companyName}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  <div className="input-group">
                    <label className="input-label">Industry</label>
                    <select
                      name="industry"
                      className="select-field"
                      value={formData.industry}
                      onChange={handleChange}
                    >
                      <option value="Technology">Technology</option>
                      <option value="Finance">Finance</option>
                      <option value="Healthcare">Healthcare</option>
                      <option value="Education">Education</option>
                      <option value="Marketing">Marketing</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  <div className="input-group">
                    <label className="input-label">Email</label>
                    <input
                      type="email"
                      name="email"
                      className="input-field"
                      value={formData.email}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  <div className="input-group">
                    <label className="input-label">Phone</label>
                    <input
                      type="tel"
                      name="phone"
                      className="input-field"
                      value={formData.phone}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="input-group">
                    <label className="input-label">Website</label>
                    <input
                      type="url"
                      name="website"
                      className="input-field"
                      value={formData.website}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="input-group">
                    <label className="input-label">Location</label>
                    <input
                      type="text"
                      name="location"
                      className="input-field"
                      value={formData.location}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                <div className="input-group">
                  <label className="input-label">About Company</label>
                  <textarea
                    name="about"
                    className="textarea-field"
                    rows="6"
                    value={formData.about}
                    onChange={handleChange}
                    placeholder="Tell us about your company..."
                  />
                </div>

                  <div className="form-actions">
                    <button 
                      type="submit" 
                      className="btn btn-primary"
                      disabled={loading}
                    >
                      {loading ? (
                        <>
                          <i className="fas fa-spinner fa-spin"></i> Saving...
                        </>
                      ) : (
                        <>
                          <i className="fas fa-save"></i> Save Changes
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </form>
            )}

            {activeTab === 'settings' && (
              <div className="profile-section card">
                <h2 className="section-heading">Account Settings</h2>
                
                <form onSubmit={handlePasswordSubmit}>
                  <div className="settings-section">
                    <h3 className="subsection-heading" style={{ fontSize: '1.1rem', marginBottom: '1rem', color: '#333' }}>
                      <i className="fas fa-lock"></i> Change Password
                    </h3>
                    
                    {passwordError && (
                      <div className="alert alert-error" style={{ 
                        padding: '0.75rem 1rem', 
                        marginBottom: '1rem', 
                        background: '#fee', 
                        color: '#c33', 
                        borderRadius: '8px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem'
                      }}>
                        <i className="fas fa-exclamation-circle"></i> {passwordError}
                      </div>
                    )}
                    
                    {passwordSuccess && (
                      <div className="alert alert-success" style={{ 
                        padding: '0.75rem 1rem', 
                        marginBottom: '1rem', 
                        background: '#efe', 
                        color: '#3c3', 
                        borderRadius: '8px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem'
                      }}>
                        <i className="fas fa-check-circle"></i> {passwordSuccess}
                      </div>
                    )}

                    <div className="input-group">
                      <label className="input-label">Current Password</label>
                      <input
                        type="password"
                        name="currentPassword"
                        className="input-field"
                        value={passwordData.currentPassword}
                        onChange={handlePasswordChange}
                        required
                      />
                    </div>

                    <div className="input-group">
                      <label className="input-label">New Password</label>
                      <input
                        type="password"
                        name="newPassword"
                        className="input-field"
                        value={passwordData.newPassword}
                        onChange={handlePasswordChange}
                        required
                        minLength={6}
                      />
                      <small className="input-hint" style={{ fontSize: '0.875rem', color: '#666', marginTop: '0.25rem', display: 'block' }}>
                        Must be at least 6 characters
                      </small>
                    </div>

                    <div className="input-group">
                      <label className="input-label">Confirm New Password</label>
                      <input
                        type="password"
                        name="confirmPassword"
                        className="input-field"
                        value={passwordData.confirmPassword}
                        onChange={handlePasswordChange}
                        required
                        minLength={6}
                      />
                    </div>

                    <div className="form-actions">
                      <button 
                        type="submit" 
                        className="btn btn-primary"
                        disabled={passwordLoading}
                      >
                        {passwordLoading ? (
                          <>
                            <i className="fas fa-spinner fa-spin"></i> Changing...
                          </>
                        ) : (
                          <>
                            <i className="fas fa-key"></i> Change Password
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </form>

                <div className="settings-section" style={{ marginTop: '2rem', paddingTop: '2rem', borderTop: '1px solid #e0e0e0' }}>
                  <h3 className="subsection-heading" style={{ fontSize: '1.1rem', marginBottom: '1rem', color: '#333' }}>
                    <i className="fas fa-sign-out-alt"></i> Sign Out
                  </h3>
                  <p style={{ marginBottom: '1rem', color: '#666' }}>
                    Sign out of your account. You will need to log in again to access your profile.
                  </p>
                  <button 
                    type="button" 
                    className="btn btn-outline btn-danger"
                    onClick={handleSignOut}
                    style={{
                      background: 'transparent',
                      border: '2px solid #dc3545',
                      color: '#dc3545',
                      padding: '0.75rem 1.5rem',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      fontWeight: '500',
                      transition: 'all 0.3s ease'
                    }}
                    onMouseEnter={(e) => {
                      e.target.style.background = '#dc3545';
                      e.target.style.color = '#fff';
                    }}
                    onMouseLeave={(e) => {
                      e.target.style.background = 'transparent';
                      e.target.style.color = '#dc3545';
                    }}
                  >
                    <i className="fas fa-sign-out-alt"></i> Sign Out
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmployerProfile;

