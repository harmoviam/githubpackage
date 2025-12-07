import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { employersAPI } from '../../services/api';
import './EmployerDashboard.css';

const EmployerDashboard = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview');
  const [employer, setEmployer] = useState(null);
  const [postedJobs, setPostedJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [stats, setStats] = useState({
    postedJobs: 0,
    totalApplications: 0,
    activeJobs: 0,
    interviews: 0
  });

  useEffect(() => {
    // Get employer from localStorage
    const employerData = localStorage.getItem('employer');
    if (!employerData) {
      navigate('/employer/login');
      return;
    }

    const employerObj = JSON.parse(employerData);
    setEmployer(employerObj);
    fetchDashboardData(employerObj.id);
  }, [navigate]);

  const fetchDashboardData = async (employerId) => {
    try {
      setLoading(true);
      
      // Fetch employer's jobs
      const jobsData = await employersAPI.getJobs(employerId);
      setPostedJobs(jobsData || []);

      // Calculate stats
      const activeJobs = jobsData.filter(job => job.status === 'active').length;
      const totalApplications = jobsData.reduce((sum, job) => sum + (job.applications_count || 0), 0);
      const interviews = 0; // Can be calculated from applications with status 'interview'

      setStats({
        postedJobs: jobsData.length,
        totalApplications: totalApplications,
        activeJobs: activeJobs,
        interviews: interviews
      });

      // Fetch all applications (we'll get them from all jobs)
      const allApplications = [];
      for (const job of jobsData) {
        try {
          const jobApplications = await employersAPI.getApplications(employerId, job.id);
          allApplications.push(...jobApplications.map(app => ({
            ...app,
            jobTitle: job.title
          })));
        } catch (err) {
          console.error(`Error fetching applications for job ${job.id}:`, err);
        }
      }
      setApplications(allApplications);

    } catch (err) {
      setError(err.message || 'Failed to load dashboard data');
      console.error('Dashboard error:', err);
    } finally {
      setLoading(false);
    }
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

  if (loading) {
    return (
      <div className="employer-dashboard-page">
        <div className="page-header">
          <div className="container">
            <h1>Employer Dashboard</h1>
            <p>Manage your job postings and candidates</p>
          </div>
        </div>
        <div className="section">
          <div className="container">
            <div style={{ textAlign: 'center', padding: '3rem' }}>
              <i className="fas fa-spinner fa-spin" style={{ fontSize: '2rem', color: 'var(--primary-blue)' }}></i>
              <p style={{ marginTop: '1rem' }}>Loading dashboard...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="employer-dashboard-page">
        <div className="page-header">
          <div className="container">
            <h1>Employer Dashboard</h1>
            <p>Manage your job postings and candidates</p>
          </div>
        </div>
        <div className="section">
          <div className="container">
            <div className="alert alert-error" style={{ 
              padding: '1rem', 
              background: '#fee', 
              color: '#c33', 
              borderRadius: '0.5rem' 
            }}>
              <i className="fas fa-exclamation-circle"></i> {error}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="employer-dashboard-page">
      <div className="page-header">
        <div className="container">
          <h1>Employer Dashboard</h1>
          <p>Manage your job postings and candidates</p>
        </div>
      </div>

      <div className="section">
        <div className="container">
          <div className="dashboard-header">
            <div className="dashboard-actions">
              <Link to="/employer/post-job" className="btn btn-primary">
                <i className="fas fa-plus"></i> Post New Job
              </Link>
            </div>
          </div>

          <div className="dashboard-tabs">
            <button
              className={`tab-btn ${activeTab === 'overview' ? 'active' : ''}`}
              onClick={() => setActiveTab('overview')}
            >
              <i className="fas fa-chart-line"></i> Overview
            </button>
            <button
              className={`tab-btn ${activeTab === 'jobs' ? 'active' : ''}`}
              onClick={() => setActiveTab('jobs')}
            >
              <i className="fas fa-briefcase"></i> Posted Jobs
            </button>
            <button
              className={`tab-btn ${activeTab === 'applications' ? 'active' : ''}`}
              onClick={() => setActiveTab('applications')}
            >
              <i className="fas fa-users"></i> Applications
            </button>
          </div>

          {activeTab === 'overview' && (
            <div className="dashboard-content">
              <div className="stats-grid grid grid-4">
                <div className="stats-card card">
                  <div className="stats-icon" style={{ background: 'rgba(37, 99, 235, 0.1)', color: 'var(--primary-blue)' }}>
                    <i className="fas fa-briefcase"></i>
                  </div>
                  <div className="stats-number">{stats.postedJobs}</div>
                  <div className="stats-label">Posted Jobs</div>
                </div>
                <div className="stats-card card">
                  <div className="stats-icon" style={{ background: 'rgba(16, 185, 129, 0.1)', color: 'var(--success)' }}>
                    <i className="fas fa-file-alt"></i>
                  </div>
                  <div className="stats-number">{stats.totalApplications}</div>
                  <div className="stats-label">Applications</div>
                </div>
                <div className="stats-card card">
                  <div className="stats-icon" style={{ background: 'rgba(245, 158, 11, 0.1)', color: 'var(--warning)' }}>
                    <i className="fas fa-check-circle"></i>
                  </div>
                  <div className="stats-number">{stats.activeJobs}</div>
                  <div className="stats-label">Active Jobs</div>
                </div>
                <div className="stats-card card">
                  <div className="stats-icon" style={{ background: 'rgba(20, 184, 166, 0.1)', color: 'var(--primary-teal)' }}>
                    <i className="fas fa-calendar-check"></i>
                  </div>
                  <div className="stats-number">{stats.interviews}</div>
                  <div className="stats-label">Interviews</div>
                </div>
              </div>

              <div className="dashboard-sections grid grid-2">
                <div className="dashboard-section card">
                  <h3 className="section-title-small">Recent Applications</h3>
                  <div className="applications-list">
                    {applications.length > 0 ? (
                      applications.slice(0, 3).map(app => (
                        <div key={app.id} className="application-item">
                          <div className="application-info">
                            <h4>{app.full_name || 'Candidate'}</h4>
                            <p className="text-muted">{app.jobTitle || app.job}</p>
                            <span className="application-date">{formatDate(app.applied_at)}</span>
                          </div>
                          <span className={`badge ${app.status === 'pending' || app.status === 'New' ? 'badge-primary' : 'badge-warning'}`}>
                            {app.status || 'New'}
                          </span>
                        </div>
                      ))
                    ) : (
                      <p style={{ padding: '1rem', color: 'var(--gray-600)' }}>No applications yet</p>
                    )}
                  </div>
                  <button 
                    className="btn btn-outline btn-block"
                    onClick={() => setActiveTab('applications')}
                  >
                    View All Applications
                  </button>
                </div>

                <div className="dashboard-section card">
                  <h3 className="section-title-small">Active Jobs</h3>
                  <div className="jobs-preview">
                    {postedJobs.length > 0 ? (
                      postedJobs.filter(job => job.status === 'active').slice(0, 3).map(job => (
                        <div key={job.id} className="job-preview-item">
                          <h4>{job.title}</h4>
                          <div className="job-stats">
                            <span><i className="fas fa-file-alt"></i> {job.applications_count || 0} Applications</span>
                            <span><i className="fas fa-calendar"></i> {formatDate(job.created_at)}</span>
                          </div>
                        </div>
                      ))
                    ) : (
                      <p style={{ padding: '1rem', color: 'var(--gray-600)' }}>No jobs posted yet</p>
                    )}
                  </div>
                  <Link to="/employer/post-job" className="btn btn-outline btn-block">
                    Post New Job
                  </Link>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'jobs' && (
            <div className="dashboard-content">
              {postedJobs.length > 0 ? (
                <div className="jobs-list">
                  {postedJobs.map(job => (
                    <div key={job.id} className="job-card card">
                      <div className="job-header">
                        <div className="job-info">
                          <h3 className="job-title">{job.title}</h3>
                          <p className="job-company" style={{ color: 'var(--gray-600)', marginBottom: '0.5rem' }}>
                            {job.company || job.employer_company}
                          </p>
                          <div className="job-meta">
                            <span className="job-stat">
                              <i className="fas fa-file-alt"></i> {job.applications_count || 0} Applications
                            </span>
                            <span className="job-stat">
                              <i className="fas fa-map-marker-alt"></i> {job.location}
                            </span>
                            <span className="job-posted">Posted {formatDate(job.created_at)}</span>
                          </div>
                        </div>
                        <div className="job-status">
                          <span className={`badge ${job.status === 'active' ? 'badge-success' : 'badge-warning'}`}>
                            {job.status || 'Active'}
                          </span>
                        </div>
                      </div>
                      <div className="job-footer">
                        <button 
                          className="btn btn-outline"
                          onClick={() => setActiveTab('applications')}
                        >
                          <i className="fas fa-users"></i> View Applicants ({job.applications_count || 0})
                        </button>
                        <button className="btn btn-primary">
                          <i className="fas fa-eye"></i> View Job
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="card" style={{ padding: '3rem', textAlign: 'center' }}>
                  <i className="fas fa-briefcase" style={{ fontSize: '3rem', color: 'var(--gray-400)', marginBottom: '1rem' }}></i>
                  <h3 style={{ marginBottom: '0.5rem' }}>No Jobs Posted Yet</h3>
                  <p style={{ color: 'var(--gray-600)', marginBottom: '1.5rem' }}>
                    Start posting jobs to find great candidates
                  </p>
                  <Link to="/employer/post-job" className="btn btn-primary">
                    <i className="fas fa-plus"></i> Post Your First Job
                  </Link>
                </div>
              )}
            </div>
          )}

          {activeTab === 'applications' && (
            <div className="dashboard-content">
              <div className="applications-table card">
                <div className="table-header">
                  <h3>All Applications ({applications.length})</h3>
                  <div className="table-filters">
                    <select className="select-field" style={{ width: '200px' }}>
                      <option>All Status</option>
                      <option>Pending</option>
                      <option>Reviewing</option>
                      <option>Interview</option>
                      <option>Rejected</option>
                    </select>
                  </div>
                </div>
                {applications.length > 0 ? (
                  <div className="applications-list">
                    {applications.map(app => (
                      <div key={app.id} className="application-item">
                        <div className="application-info">
                          <h4>{app.full_name || 'Candidate'}</h4>
                          <p className="text-muted">{app.jobTitle || 'Job Application'}</p>
                          <span className="application-date">{formatDate(app.applied_at)}</span>
                        </div>
                        <div className="application-actions">
                          <span className={`badge ${app.status === 'pending' || app.status === 'New' ? 'badge-primary' : app.status === 'rejected' ? 'badge-warning' : 'badge-success'}`}>
                            {app.status || 'Pending'}
                          </span>
                          {app.resume_url && (
                            <a href={app.resume_url} target="_blank" rel="noopener noreferrer" className="btn btn-outline">
                              <i className="fas fa-file-pdf"></i> View Resume
                            </a>
                          )}
                          <button className="btn btn-primary">
                            <i className="fas fa-envelope"></i> Contact
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--gray-600)' }}>
                    <i className="fas fa-inbox" style={{ fontSize: '2rem', marginBottom: '1rem', opacity: 0.5 }}></i>
                    <p>No applications yet</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default EmployerDashboard;

