import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { jobsAPI, usersAPI } from '../../services/api';
import './JobSearch.css';

const JobSearch = () => {
  const navigate = useNavigate();
  const [filters, setFilters] = useState({
    keyword: '',
    location: '',
    category: '',
    salary: '',
    remote: false
  });
  const [jobs, setJobs] = useState([]);
  const [filteredJobs, setFilteredJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [sortBy, setSortBy] = useState('recent');
  const [savedJobs, setSavedJobs] = useState(new Set());
  const [savingJobId, setSavingJobId] = useState(null);

  useEffect(() => {
    fetchJobs();
    // Load saved jobs if user is logged in
    const user = JSON.parse(localStorage.getItem('user') || 'null');
    if (user) {
      loadSavedJobs(user.id);
    }
  }, []);

  useEffect(() => {
    applyFilters();
  }, [filters, jobs, sortBy]);

  const fetchJobs = async () => {
    try {
      setLoading(true);
      setError('');
      const apiFilters = {};
      
      if (filters.category) apiFilters.category = filters.category;
      if (filters.location) apiFilters.location = filters.location;
      if (filters.remote) apiFilters.remote = 'true';
      if (filters.salary) apiFilters.salary = filters.salary;
      if (filters.keyword) apiFilters.keyword = filters.keyword;

      const jobsData = await jobsAPI.getAll(apiFilters);
      setJobs(jobsData || []);
      setFilteredJobs(jobsData || []);
    } catch (err) {
      setError(err.message || 'Failed to load jobs');
      console.error('Fetch jobs error:', err);
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...jobs];

    // Note: Keyword filtering is now done on the backend, but we can do additional client-side filtering if needed

    // Sort jobs
    if (sortBy === 'recent') {
      filtered.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    } else if (sortBy === 'salary-high') {
      filtered.sort((a, b) => (b.salary_max || 0) - (a.salary_max || 0));
    } else if (sortBy === 'salary-low') {
      filtered.sort((a, b) => (a.salary_min || 0) - (b.salary_min || 0));
    }

    setFilteredJobs(filtered);
  };

  const handleFilterChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFilters({
      ...filters,
      [name]: type === 'checkbox' ? checked : value
    });
  };

  const handleSearch = () => {
    fetchJobs();
  };

  const formatSalary = (job) => {
    if (job.salary_display) {
      return job.salary_display;
    }
    if (job.salary_min && job.salary_max) {
      return `$${Math.floor(job.salary_min / 1000)}k - $${Math.floor(job.salary_max / 1000)}k`;
    }
    if (job.salary_min) {
      return `$${Math.floor(job.salary_min / 1000)}k+`;
    }
    return 'Salary not specified';
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Recently';
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return '1 day ago';
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
    return `${Math.floor(diffDays / 30)} months ago`;
  };

  const loadSavedJobs = async (userId) => {
    try {
      const saved = await usersAPI.getSavedJobs(userId);
      // Handle both job.id and job.job_id formats
      const savedIds = new Set(saved.map(job => {
        const id = job.id || job.job_id;
        return id ? String(id) : null;
      }).filter(Boolean));
      setSavedJobs(savedIds);
    } catch (err) {
      console.error('Error loading saved jobs:', err);
      // If error, just continue without saved jobs list
    }
  };

  const handleSaveJob = async (jobId) => {
    const user = JSON.parse(localStorage.getItem('user') || 'null');
    if (!user) {
      if (window.confirm('Please login to save jobs. Would you like to login now?')) {
        navigate('/jobseeker/login');
      }
      return;
    }

    const jobIdStr = String(jobId);

    // Check if already saved
    if (savedJobs.has(jobIdStr)) {
      alert('This job is already in your saved jobs!');
      return;
    }

    setSavingJobId(jobId);

    try {
      const response = await jobsAPI.save(jobId, { userId: user.id });
      
      // Update saved jobs state
      setSavedJobs(new Set([...savedJobs, jobIdStr]));
      
      // Show success notification
      const notification = document.createElement('div');
      notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background: #10b981;
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 0.5rem;
        box-shadow: 0 4px 6px rgba(0,0,0,0.1);
        z-index: 10000;
        font-size: 0.875rem;
      `;
      notification.innerHTML = '<i class="fas fa-check-circle"></i> Job saved successfully!';
      document.body.appendChild(notification);
      
      setTimeout(() => {
        notification.style.opacity = '0';
        notification.style.transition = 'opacity 0.3s';
        setTimeout(() => notification.remove(), 300);
      }, 2000);
    } catch (err) {
      console.error('Save job error:', err);
      const errorMsg = err.message || 'Failed to save job. Please try again.';
      
      // Show error notification
      const notification = document.createElement('div');
      notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background: #ef4444;
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 0.5rem;
        box-shadow: 0 4px 6px rgba(0,0,0,0.1);
        z-index: 10000;
        font-size: 0.875rem;
      `;
      notification.innerHTML = `<i class="fas fa-exclamation-circle"></i> ${errorMsg}`;
      document.body.appendChild(notification);
      
      setTimeout(() => {
        notification.style.opacity = '0';
        notification.style.transition = 'opacity 0.3s';
        setTimeout(() => notification.remove(), 300);
      }, 3000);
    } finally {
      setSavingJobId(null);
    }
  };

  const handleApply = (jobId) => {
    const user = JSON.parse(localStorage.getItem('user') || 'null');
    if (!user) {
      navigate('/jobseeker/login');
      return;
    }
    // Navigate to application page or show modal
    alert('Application feature coming soon!');
  };

  return (
    <div className="job-search-page">
      <div className="page-header">
        <div className="container">
          <h1>Find Your Dream Job</h1>
          <p>Search through thousands of job opportunities</p>
        </div>
      </div>

      <div className="section">
        <div className="container">
          <div className="search-layout">
            <div className="filters-sidebar">
              <div className="filters-card card">
                <h3 className="filters-title">
                  <i className="fas fa-filter"></i> Filters
                </h3>

                <div className="filter-group">
                  <label className="input-label">Job Title / Keyword</label>
                  <input
                    type="text"
                    name="keyword"
                    className="input-field"
                    placeholder="e.g. Software Engineer"
                    value={filters.keyword}
                    onChange={handleFilterChange}
                  />
                </div>

                <div className="filter-group">
                  <label className="input-label">Location</label>
                  <input
                    type="text"
                    name="location"
                    className="input-field"
                    placeholder="City, State or Remote"
                    value={filters.location}
                    onChange={handleFilterChange}
                  />
                </div>

                <div className="filter-group">
                  <label className="input-label">Category</label>
                  <select
                    name="category"
                    className="select-field"
                    value={filters.category}
                    onChange={handleFilterChange}
                  >
                    <option value="">All Categories</option>
                    <option value="tech">Technology</option>
                    <option value="finance">Finance</option>
                    <option value="healthcare">Healthcare</option>
                    <option value="education">Education</option>
                    <option value="marketing">Marketing</option>
                  </select>
                </div>

                <div className="filter-group">
                  <label className="input-label">Salary Range</label>
                  <select
                    name="salary"
                    className="select-field"
                    value={filters.salary}
                    onChange={handleFilterChange}
                  >
                    <option value="">Any Salary</option>
                    <option value="50-80">$50k - $80k</option>
                    <option value="80-100">$80k - $100k</option>
                    <option value="100-130">$100k - $130k</option>
                    <option value="130+">$130k+</option>
                  </select>
                </div>

                <div className="filter-group">
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      name="remote"
                      checked={filters.remote}
                      onChange={handleFilterChange}
                    />
                    <span>Remote Only</span>
                  </label>
                </div>

                <button 
                  className="btn btn-primary btn-block"
                  onClick={handleSearch}
                >
                  <i className="fas fa-search"></i> Apply Filters
                </button>
              </div>
            </div>

            <div className="jobs-content">
              <div className="jobs-header">
                <h2 className="jobs-count">
                  {loading ? 'Loading...' : `${filteredJobs.length} Jobs Found`}
                </h2>
                <select 
                  className="sort-select"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                >
                  <option value="recent">Most Recent</option>
                  <option value="salary-high">Salary: High to Low</option>
                  <option value="salary-low">Salary: Low to High</option>
                </select>
              </div>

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

              {loading ? (
                <div style={{ textAlign: 'center', padding: '3rem' }}>
                  <i className="fas fa-spinner fa-spin" style={{ fontSize: '2rem', color: 'var(--primary-blue)' }}></i>
                  <p style={{ marginTop: '1rem' }}>Loading jobs...</p>
                </div>
              ) : filteredJobs.length > 0 ? (
                <div className="jobs-list">
                  {filteredJobs.map(job => (
                    <div key={job.id} className="job-card card">
                      <div className="job-header">
                        <div className="job-info">
                          <h3 className="job-title">{job.title}</h3>
                          <p className="job-company">{job.company || job.employer_company}</p>
                          <div className="job-meta">
                            <span className="job-location">
                              <i className="fas fa-map-marker-alt"></i> {job.location}
                            </span>
                            {job.remote && (
                              <span className="badge badge-primary">
                                <i className="fas fa-home"></i> Remote
                              </span>
                            )}
                            <span className="badge badge-success">{job.type}</span>
                          </div>
                        </div>
                        <div className="job-salary">{formatSalary(job)}</div>
                      </div>
                      <p className="job-description">
                        {job.description?.substring(0, 200)}
                        {job.description?.length > 200 ? '...' : ''}
                      </p>
                      <div className="job-footer">
                        <span className="job-posted">Posted {formatDate(job.created_at)}</span>
                        <div className="job-actions">
                          <button 
                            className="btn btn-outline"
                            onClick={() => handleSaveJob(job.id)}
                            disabled={savingJobId === job.id}
                            style={savedJobs.has(String(job.id)) ? { 
                              color: '#ef4444',
                              borderColor: '#ef4444'
                            } : {}}
                          >
                            {savingJobId === job.id ? (
                              <>
                                <i className="fas fa-spinner fa-spin"></i> Saving...
                              </>
                            ) : (
                              <>
                                <i className={savedJobs.has(String(job.id)) ? 'fas fa-heart' : 'far fa-heart'}></i> 
                                {savedJobs.has(String(job.id)) ? ' Saved' : ' Save'}
                              </>
                            )}
                          </button>
                          <button 
                            className="btn btn-primary"
                            onClick={() => handleApply(job.id)}
                          >
                            Apply Now
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="card" style={{ padding: '3rem', textAlign: 'center' }}>
                  <i className="fas fa-briefcase" style={{ fontSize: '3rem', color: 'var(--gray-400)', marginBottom: '1rem' }}></i>
                  <h3 style={{ marginBottom: '0.5rem' }}>No Jobs Found</h3>
                  <p style={{ color: 'var(--gray-600)' }}>
                    Try adjusting your filters or check back later for new opportunities.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default JobSearch;

