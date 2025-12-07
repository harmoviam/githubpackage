import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { jobsAPI } from '../../services/api';
import './PostJob.css';

const PostJob = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: '',
    category: '',
    type: 'Full-time',
    location: '',
    remote: false,
    salaryMin: '',
    salaryMax: '',
    description: '',
    requirements: '',
    benefits: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [employer, setEmployer] = useState(null);

  useEffect(() => {
    // Get employer info from localStorage
    const employerData = localStorage.getItem('employer');
    if (employerData) {
      setEmployer(JSON.parse(employerData));
    } else {
      // Redirect to login if not authenticated
      navigate('/employer/login');
    }
  }, [navigate]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value
    });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess(false);

    if (!employer) {
      setError('Please login as an employer to post jobs');
      return;
    }

    // Generate salary display string
    let salaryDisplay = '';
    if (formData.salaryMin && formData.salaryMax) {
      const min = parseInt(formData.salaryMin);
      const max = parseInt(formData.salaryMax);
      salaryDisplay = `$${Math.floor(min / 1000)}k - $${Math.floor(max / 1000)}k`;
    } else if (formData.salaryMin) {
      salaryDisplay = `$${Math.floor(parseInt(formData.salaryMin) / 1000)}k+`;
    }

    setLoading(true);

    try {
      const jobData = {
        title: formData.title,
        company: employer.companyName || 'Your Company',
        location: formData.location,
        remote: formData.remote,
        salaryMin: formData.salaryMin ? parseInt(formData.salaryMin) : null,
        salaryMax: formData.salaryMax ? parseInt(formData.salaryMax) : null,
        salaryDisplay: salaryDisplay,
        type: formData.type,
        category: formData.category,
        description: formData.description,
        requirements: formData.requirements,
        benefits: formData.benefits || '',
        employerId: employer.id
      };

      const response = await jobsAPI.create(jobData);

      setSuccess(true);
      
      // Redirect to dashboard after 2 seconds
      setTimeout(() => {
        navigate('/employer/dashboard');
      }, 2000);
    } catch (err) {
      setError(err.message || 'Failed to post job. Please try again.');
      console.error('Post job error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="post-job-page">
      <div className="page-header">
        <div className="container">
          <h1>Post a New Job</h1>
          <p>Reach thousands of qualified candidates</p>
        </div>
      </div>

      <div className="section">
        <div className="container">
          <div className="form-container" style={{ maxWidth: '900px' }}>
            <form onSubmit={handleSubmit}>
              <div className="form-card">
                <h2 className="form-title">Job Details</h2>

                {error && (
                  <div className="alert alert-error" style={{ 
                    padding: '1rem', 
                    background: '#fee', 
                    color: '#c33', 
                    borderRadius: '0.5rem', 
                    marginBottom: '1.5rem' 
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
                    marginBottom: '1.5rem' 
                  }}>
                    <i className="fas fa-check-circle"></i> Job posted successfully! Redirecting to dashboard...
                  </div>
                )}

                <div className="form-section">
                  <h3 className="section-heading-small">Basic Information</h3>
                  <div className="grid grid-2">
                    <div className="input-group">
                      <label className="input-label">Job Title *</label>
                      <input
                        type="text"
                        name="title"
                        className="input-field"
                        placeholder="e.g. Senior React Developer"
                        value={formData.title}
                        onChange={handleChange}
                        required
                      />
                    </div>
                    <div className="input-group">
                      <label className="input-label">Category *</label>
                      <select
                        name="category"
                        className="select-field"
                        value={formData.category}
                        onChange={handleChange}
                        required
                      >
                        <option value="">Select Category</option>
                        <option value="tech">Technology</option>
                        <option value="finance">Finance</option>
                        <option value="healthcare">Healthcare</option>
                        <option value="education">Education</option>
                        <option value="marketing">Marketing</option>
                      </select>
                    </div>
                    <div className="input-group">
                      <label className="input-label">Job Type *</label>
                      <select
                        name="type"
                        className="select-field"
                        value={formData.type}
                        onChange={handleChange}
                        required
                      >
                        <option value="Full-time">Full-time</option>
                        <option value="Part-time">Part-time</option>
                        <option value="Contract">Contract</option>
                        <option value="Internship">Internship</option>
                      </select>
                    </div>
                    <div className="input-group">
                      <label className="input-label">Location *</label>
                      <input
                        type="text"
                        name="location"
                        className="input-field"
                        placeholder="e.g. San Francisco, CA"
                        value={formData.location}
                        onChange={handleChange}
                        required
                      />
                    </div>
                  </div>

                  <div className="input-group">
                    <label className="checkbox-label">
                      <input
                        type="checkbox"
                        name="remote"
                        checked={formData.remote}
                        onChange={handleChange}
                      />
                      <span>Remote Work Available</span>
                    </label>
                  </div>

                  <div className="grid grid-2">
                    <div className="input-group">
                      <label className="input-label">Minimum Salary</label>
                      <input
                        type="number"
                        name="salaryMin"
                        className="input-field"
                        placeholder="e.g. 100000"
                        value={formData.salaryMin}
                        onChange={handleChange}
                      />
                    </div>
                    <div className="input-group">
                      <label className="input-label">Maximum Salary</label>
                      <input
                        type="number"
                        name="salaryMax"
                        className="input-field"
                        placeholder="e.g. 150000"
                        value={formData.salaryMax}
                        onChange={handleChange}
                      />
                    </div>
                  </div>
                </div>

                <div className="form-section">
                  <h3 className="section-heading-small">Job Description *</h3>
                  <div className="input-group">
                    <textarea
                      name="description"
                      className="textarea-field"
                      rows="8"
                      placeholder="Describe the role, responsibilities, and what makes this position exciting..."
                      value={formData.description}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                <div className="form-section">
                  <h3 className="section-heading-small">Requirements *</h3>
                  <div className="input-group">
                    <textarea
                      name="requirements"
                      className="textarea-field"
                      rows="6"
                      placeholder="List the required skills, experience, and qualifications..."
                      value={formData.requirements}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                <div className="form-section">
                  <h3 className="section-heading-small">Benefits & Perks</h3>
                  <div className="input-group">
                    <textarea
                      name="benefits"
                      className="textarea-field"
                      rows="4"
                      placeholder="Health insurance, 401k, flexible hours, etc..."
                      value={formData.benefits}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                <div className="form-actions">
                  <button 
                    type="button" 
                    className="btn btn-outline"
                    onClick={() => navigate('/employer/dashboard')}
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    className="btn btn-primary"
                    disabled={loading || success}
                  >
                    {loading ? (
                      <>
                        <i className="fas fa-spinner fa-spin"></i> Posting Job...
                      </>
                    ) : success ? (
                      <>
                        <i className="fas fa-check"></i> Posted!
                      </>
                    ) : (
                      <>
                        <i className="fas fa-paper-plane"></i> Post Job
                      </>
                    )}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PostJob;

