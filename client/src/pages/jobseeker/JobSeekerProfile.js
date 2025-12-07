import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { authAPI, usersAPI, resumeAPI } from '../../services/api';
import './JobSeekerProfile.css';

const JobSeekerProfile = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('personal');
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    location: '',
    bio: '',
    skills: [],
    experience: [],
    education: []
  });

  const [newSkill, setNewSkill] = useState('');
  const [resumeFile, setResumeFile] = useState(null);
  const [parsingResume, setParsingResume] = useState(false);
  const [parseError, setParseError] = useState('');
  const [parseSuccess, setParseSuccess] = useState(false);
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordError, setPasswordError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState('');

  useEffect(() => {
    const loadProfile = async () => {
      try {
        setLoading(true);
        setError('');
        
        const userData = localStorage.getItem('user');
        if (!userData) {
          setError('User not logged in');
          navigate('/jobseeker/login');
          return;
        }

        const parsedUser = JSON.parse(userData);
        setUser(parsedUser);

        // Try to fetch profile from API
        try {
          const profileData = await usersAPI.getProfile(parsedUser.id);
          setFormData({
            fullName: profileData.fullName || profileData.full_name || '',
            email: profileData.email || '',
            phone: profileData.phone || '',
            location: profileData.location || '',
            bio: profileData.bio || '',
            skills: profileData.skills || [],
            experience: profileData.experience || [],
            education: profileData.education || []
          });
        } catch (apiError) {
          // If API fails, use localStorage data
          console.warn('Failed to fetch profile from API, using localStorage data:', apiError);
          setFormData(prev => ({
            ...prev,
            fullName: parsedUser.fullName || prev.fullName,
            email: parsedUser.email || prev.email
          }));
        }
      } catch (err) {
        console.error('Error loading profile:', err);
        setError(err.message || 'Failed to load profile');
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, [navigate]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleAddSkill = () => {
    if (newSkill && !formData.skills.includes(newSkill)) {
      setFormData({
        ...formData,
        skills: [...formData.skills, newSkill]
      });
      setNewSkill('');
    }
  };

  const handleRemoveSkill = (skill) => {
    setFormData({
      ...formData,
      skills: formData.skills.filter(s => s !== skill)
    });
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setResumeFile(file);
      setParseError('');
      setParseSuccess(false);
    }
  };

  const handleParseResume = async () => {
    if (!resumeFile || !user || !user.id) {
      setParseError('Please select a resume file');
      return;
    }

    setParsingResume(true);
    setParseError('');
    setParseSuccess(false);

    try {
      const result = await resumeAPI.parseResume(user.id, resumeFile);
      
      if (result.success && result.data) {
        const parsedData = result.data;
        
        // Auto-fill form with parsed data
        setFormData(prev => ({
          ...prev,
          fullName: parsedData.fullName || prev.fullName,
          email: parsedData.email || prev.email,
          phone: parsedData.phone || prev.phone,
          location: parsedData.location || prev.location,
          bio: parsedData.bio || prev.bio,
          skills: parsedData.skills && parsedData.skills.length > 0 
            ? [...new Set([...prev.skills, ...parsedData.skills])] 
            : prev.skills,
          experience: parsedData.experience && parsedData.experience.length > 0
            ? [...prev.experience, ...parsedData.experience]
            : prev.experience,
          education: parsedData.education && parsedData.education.length > 0
            ? [...prev.education, ...parsedData.education]
            : prev.education
        }));

        setParseSuccess(true);
        setTimeout(() => setParseSuccess(false), 5000);
      }
    } catch (err) {
      setParseError(err.message || 'Failed to parse resume. Please try again.');
      console.error('Resume parsing error:', err);
    } finally {
      setParsingResume(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!user || !user.id) {
      setError('User not logged in');
      return;
    }

    try {
      setError('');
      await usersAPI.updateProfile(user.id, formData);
      
      // Update localStorage with new data
      const updatedUser = { ...user, ...formData };
      localStorage.setItem('user', JSON.stringify(updatedUser));
      
      // Show success message
      alert('Profile updated successfully!');
    } catch (err) {
      setError(err.message || 'Failed to update profile');
      console.error('Update profile error:', err);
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

    if (!user || !user.id) {
      setPasswordError('User not logged in');
      return;
    }

    setPasswordLoading(true);

    try {
      await authAPI.changePasswordJobSeeker({
        userId: user.id,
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
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    
    // Dispatch custom event to update navbar
    window.dispatchEvent(new Event('authChange'));
    
    navigate('/jobseeker/login');
  };

  if (loading) {
    return (
      <div className="profile-page">
        <div className="page-header">
          <div className="container">
            <h1>My Profile</h1>
            <p>Loading profile...</p>
          </div>
        </div>
        <div className="section">
          <div className="container">
            <div style={{ textAlign: 'center', padding: '2rem' }}>
              <i className="fas fa-spinner fa-spin" style={{ fontSize: '2rem', color: '#007bff' }}></i>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error && !user) {
    return (
      <div className="profile-page">
        <div className="page-header">
          <div className="container">
            <h1>My Profile</h1>
            <p>Error loading profile</p>
          </div>
        </div>
        <div className="section">
          <div className="container">
            <div className="alert alert-error">
              <i className="fas fa-exclamation-circle"></i> {error}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="profile-page">
      <div className="page-header">
        <div className="container">
          <h1>My Profile</h1>
          <p>Manage your profile information and preferences</p>
        </div>
      </div>

      <div className="section">
        <div className="container">
          <div className="profile-layout">
            <div className="profile-sidebar">
              <div className="profile-card card">
                <div className="profile-avatar">
                  <i className="fas fa-user"></i>
                </div>
                <h3 className="profile-name">{formData.fullName}</h3>
                <p className="profile-email">{formData.email}</p>
                <div className="profile-stats">
                  <div className="stat">
                    <div className="stat-value">12</div>
                    <div className="stat-label">Applications</div>
                  </div>
                  <div className="stat">
                    <div className="stat-value">5</div>
                    <div className="stat-label">Saved Jobs</div>
                  </div>
                </div>
              </div>

              <div className="profile-nav card">
                <button 
                  className={`nav-item ${activeTab === 'personal' ? 'active' : ''}`}
                  onClick={() => setActiveTab('personal')}
                >
                  <i className="fas fa-user"></i> Personal Info
                </button>
                <button 
                  className={`nav-item ${activeTab === 'skills' ? 'active' : ''}`}
                  onClick={() => setActiveTab('skills')}
                >
                  <i className="fas fa-tools"></i> Skills
                </button>
                <button 
                  className={`nav-item ${activeTab === 'experience' ? 'active' : ''}`}
                  onClick={() => setActiveTab('experience')}
                >
                  <i className="fas fa-briefcase"></i> Experience
                </button>
                <button 
                  className={`nav-item ${activeTab === 'education' ? 'active' : ''}`}
                  onClick={() => setActiveTab('education')}
                >
                  <i className="fas fa-graduation-cap"></i> Education
                </button>
                <button 
                  className={`nav-item ${activeTab === 'resume' ? 'active' : ''}`}
                  onClick={() => setActiveTab('resume')}
                >
                  <i className="fas fa-file-pdf"></i> Resume
                </button>
                <button 
                  className={`nav-item ${activeTab === 'settings' ? 'active' : ''}`}
                  onClick={() => setActiveTab('settings')}
                >
                  <i className="fas fa-cog"></i> Settings
                </button>
              </div>
            </div>

            <div className="profile-content">
              {error && (
                <div className="alert alert-error" style={{ marginBottom: '1rem' }}>
                  <i className="fas fa-exclamation-circle"></i> {error}
                </div>
              )}
              
              {activeTab === 'settings' ? (
                <div className="profile-section card">
                  <h2 className="section-heading">Account Settings</h2>
                  
                  <form onSubmit={handlePasswordSubmit}>
                    <div className="settings-section">
                      <h3 className="subsection-heading">
                        <i className="fas fa-lock"></i> Change Password
                      </h3>
                      
                      {passwordError && (
                        <div className="alert alert-error">
                          <i className="fas fa-exclamation-circle"></i> {passwordError}
                        </div>
                      )}
                      
                      {passwordSuccess && (
                        <div className="alert alert-success">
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
                        <small className="input-hint">Must be at least 6 characters</small>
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
                    <h3 className="subsection-heading">
                      <i className="fas fa-sign-out-alt"></i> Sign Out
                    </h3>
                    <p style={{ marginBottom: '1rem', color: '#666' }}>
                      Sign out of your account. You will need to log in again to access your profile.
                    </p>
                    <button 
                      type="button" 
                      className="btn btn-outline btn-danger"
                      onClick={handleSignOut}
                    >
                      <i className="fas fa-sign-out-alt"></i> Sign Out
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit}>
                {activeTab === 'personal' && (
                  <div className="profile-section card">
                    <h2 className="section-heading">Personal Information</h2>
                    <div className="grid grid-2">
                      <div className="input-group">
                        <label className="input-label">Full Name</label>
                        <input
                          type="text"
                          name="fullName"
                          className="input-field"
                          value={formData.fullName}
                          onChange={handleChange}
                        />
                      </div>
                      <div className="input-group">
                        <label className="input-label">Email</label>
                        <input
                          type="email"
                          name="email"
                          className="input-field"
                          value={formData.email}
                          onChange={handleChange}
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
                      <label className="input-label">Bio</label>
                      <textarea
                        name="bio"
                        className="textarea-field"
                        rows="4"
                        value={formData.bio}
                        onChange={handleChange}
                      />
                    </div>
                  </div>
                )}

                {activeTab === 'experience' && (
                  <div className="profile-section card">
                    <h2 className="section-heading">Work Experience</h2>
                    <div className="experience-list">
                      {formData.experience.map((exp, index) => (
                        <div key={index} className="experience-item">
                          <h4>{exp.title}</h4>
                          <p className="text-muted">{exp.company} • {exp.period}</p>
                          <p>{exp.description}</p>
                        </div>
                      ))}
                    </div>
                    <button type="button" className="btn btn-outline">
                      <i className="fas fa-plus"></i> Add Experience
                    </button>
                  </div>
                )}

                {activeTab === 'education' && (
                  <div className="profile-section card">
                    <h2 className="section-heading">Education</h2>
                    <div className="education-list">
                      {formData.education.map((edu, index) => (
                        <div key={index} className="education-item">
                          <h4>{edu.degree}</h4>
                          <p className="text-muted">{edu.institution} • {edu.year}</p>
                        </div>
                      ))}
                    </div>
                    <button type="button" className="btn btn-outline">
                      <i className="fas fa-plus"></i> Add Education
                    </button>
                  </div>
                )}

                {activeTab === 'skills' && (
                  <div className="profile-section card">
                    <h2 className="section-heading">Skills</h2>
                    <div className="skills-container">
                      <div className="skills-list">
                        {formData.skills.map((skill, index) => (
                          <span key={index} className="skill-tag">
                            {skill}
                            <button
                              type="button"
                              className="skill-remove"
                              onClick={() => handleRemoveSkill(skill)}
                            >
                              <i className="fas fa-times"></i>
                            </button>
                          </span>
                        ))}
                      </div>
                      <div className="skill-input-group">
                        <input
                          type="text"
                          className="input-field"
                          placeholder="Add a skill"
                          value={newSkill}
                          onChange={(e) => setNewSkill(e.target.value)}
                          onKeyPress={(e) => e.key === 'Enter' && handleAddSkill()}
                        />
                        <button type="button" className="btn btn-primary" onClick={handleAddSkill}>
                          <i className="fas fa-plus"></i> Add
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'resume' && (
                  <div className="profile-section card">
                    <h2 className="section-heading">Resume Upload & Parsing</h2>
                    <p style={{ color: '#666', marginBottom: '1.5rem' }}>
                      Upload your resume (PDF or Word) and we'll automatically extract your information to fill your profile.
                    </p>
                    
                    <div className="resume-upload">
                      <div className="upload-area">
                        <i className="fas fa-cloud-upload-alt"></i>
                        <p>Drag and drop your resume here, or click to browse</p>
                        <p style={{ fontSize: '0.9rem', color: '#999', marginTop: '0.5rem' }}>
                          Supported formats: PDF, DOC, DOCX (Max 5MB)
                        </p>
                        <input
                          type="file"
                          accept=".pdf,.doc,.docx"
                          onChange={handleFileChange}
                          className="file-input"
                          disabled={parsingResume}
                        />
                      </div>
                      
                      {resumeFile && (
                        <div className="file-info" style={{ marginTop: '1rem' }}>
                          <i className="fas fa-file-pdf"></i>
                          <span>{resumeFile.name}</span>
                          <span style={{ marginLeft: 'auto', fontSize: '0.9rem', color: '#666' }}>
                            {(resumeFile.size / 1024 / 1024).toFixed(2)} MB
                          </span>
                        </div>
                      )}

                      {parseError && (
                        <div className="alert alert-error" style={{ marginTop: '1rem' }}>
                          <i className="fas fa-exclamation-circle"></i> {parseError}
                        </div>
                      )}

                      {parseSuccess && (
                        <div className="alert alert-success" style={{ marginTop: '1rem' }}>
                          <i className="fas fa-check-circle"></i> Resume parsed successfully! Your profile has been auto-filled. Review and save.
                        </div>
                      )}

                      {resumeFile && (
                        <div style={{ marginTop: '1rem', display: 'flex', gap: '1rem' }}>
                          <button
                            type="button"
                            onClick={handleParseResume}
                            disabled={parsingResume}
                            className="btn btn-primary"
                            style={{ flex: 1 }}
                          >
                            {parsingResume ? (
                              <>
                                <i className="fas fa-spinner fa-spin"></i> Parsing Resume...
                              </>
                            ) : (
                              <>
                                <i className="fas fa-magic"></i> Parse Resume & Auto-Fill Profile
                              </>
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              try {
                                await resumeAPI.uploadResume(user.id, resumeFile);
                                alert('Resume uploaded successfully!');
                              } catch (err) {
                                setParseError(err.message || 'Failed to upload resume');
                              }
                            }}
                            disabled={parsingResume}
                            className="btn btn-outline"
                          >
                            <i className="fas fa-upload"></i> Upload Only
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                <div className="profile-actions">
                  <button type="submit" className="btn btn-primary">
                    <i className="fas fa-save"></i> Save Changes
                  </button>
                </div>
              </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default JobSeekerProfile;

