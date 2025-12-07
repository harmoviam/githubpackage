import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import './JobSeekerDashboard.css';

const JobSeekerDashboard = () => {
  const [activeTab, setActiveTab] = useState('overview');

  const stats = {
    applications: 12,
    savedJobs: 5,
    interviews: 3,
    profileViews: 45
  };

  const savedJobs = [
    {
      id: 1,
      title: 'Senior React Developer',
      company: 'Tech Innovations Inc.',
      location: 'San Francisco, CA',
      salary: '$120k - $150k',
      savedDate: '2 days ago'
    },
    {
      id: 2,
      title: 'Full Stack Engineer',
      company: 'Digital Solutions',
      location: 'New York, NY',
      salary: '$100k - $130k',
      savedDate: '1 week ago'
    }
  ];

  const appliedJobs = [
    {
      id: 1,
      title: 'Node.js Backend Developer',
      company: 'Cloud Systems',
      location: 'Remote',
      appliedDate: '3 days ago',
      status: 'Under Review'
    },
    {
      id: 2,
      title: 'Frontend Developer',
      company: 'Web Agency',
      location: 'Los Angeles, CA',
      appliedDate: '1 week ago',
      status: 'Interview Scheduled'
    }
  ];

  const recommendedJobs = [
    {
      id: 1,
      title: 'React Native Developer',
      company: 'Mobile First',
      location: 'Remote',
      salary: '$110k - $140k',
      match: 95
    },
    {
      id: 2,
      title: 'JavaScript Engineer',
      company: 'Code Labs',
      location: 'Austin, TX',
      salary: '$100k - $125k',
      match: 88
    }
  ];

  const courses = [
    {
      id: 1,
      title: 'Advanced React Patterns',
      progress: 65,
      instructor: 'John Smith'
    },
    {
      id: 2,
      title: 'Node.js Mastery',
      progress: 30,
      instructor: 'Sarah Johnson'
    }
  ];

  return (
    <div className="dashboard-page">
      <div className="page-header">
        <div className="container">
          <h1>Dashboard</h1>
          <p>Track your job applications and career progress</p>
        </div>
      </div>

      <div className="section">
        <div className="container">
          <div className="dashboard-tabs">
            <button
              className={`tab-btn ${activeTab === 'overview' ? 'active' : ''}`}
              onClick={() => setActiveTab('overview')}
            >
              <i className="fas fa-chart-line"></i> Overview
            </button>
            <button
              className={`tab-btn ${activeTab === 'saved' ? 'active' : ''}`}
              onClick={() => setActiveTab('saved')}
            >
              <i className="fas fa-bookmark"></i> Saved Jobs
            </button>
            <button
              className={`tab-btn ${activeTab === 'applied' ? 'active' : ''}`}
              onClick={() => setActiveTab('applied')}
            >
              <i className="fas fa-paper-plane"></i> Applied Jobs
            </button>
            <button
              className={`tab-btn ${activeTab === 'recommended' ? 'active' : ''}`}
              onClick={() => setActiveTab('recommended')}
            >
              <i className="fas fa-star"></i> Recommended
            </button>
            <button
              className={`tab-btn ${activeTab === 'courses' ? 'active' : ''}`}
              onClick={() => setActiveTab('courses')}
            >
              <i className="fas fa-graduation-cap"></i> My Courses
            </button>
          </div>

          {activeTab === 'overview' && (
            <div className="dashboard-content">
              <div className="stats-grid grid grid-4">
                <div className="stats-card card">
                  <div className="stats-icon" style={{ background: 'rgba(37, 99, 235, 0.1)', color: 'var(--primary-blue)' }}>
                    <i className="fas fa-paper-plane"></i>
                  </div>
                  <div className="stats-number">{stats.applications}</div>
                  <div className="stats-label">Applications</div>
                </div>
                <div className="stats-card card">
                  <div className="stats-icon" style={{ background: 'rgba(16, 185, 129, 0.1)', color: 'var(--success)' }}>
                    <i className="fas fa-bookmark"></i>
                  </div>
                  <div className="stats-number">{stats.savedJobs}</div>
                  <div className="stats-label">Saved Jobs</div>
                </div>
                <div className="stats-card card">
                  <div className="stats-icon" style={{ background: 'rgba(245, 158, 11, 0.1)', color: 'var(--warning)' }}>
                    <i className="fas fa-calendar-check"></i>
                  </div>
                  <div className="stats-number">{stats.interviews}</div>
                  <div className="stats-label">Interviews</div>
                </div>
                <div className="stats-card card">
                  <div className="stats-icon" style={{ background: 'rgba(20, 184, 166, 0.1)', color: 'var(--primary-teal)' }}>
                    <i className="fas fa-eye"></i>
                  </div>
                  <div className="stats-number">{stats.profileViews}</div>
                  <div className="stats-label">Profile Views</div>
                </div>
              </div>

              <div className="dashboard-sections grid grid-2">
                <div className="dashboard-section card">
                  <h3 className="section-title-small">Recommended Jobs</h3>
                  <div className="jobs-preview">
                    {recommendedJobs.slice(0, 3).map(job => (
                      <div key={job.id} className="job-preview-item">
                        <h4>{job.title}</h4>
                        <p className="text-muted">{job.company} • {job.location}</p>
                        <span className="match-badge">Match: {job.match}%</span>
                      </div>
                    ))}
                  </div>
                  <Link to="/jobseeker/search" className="btn btn-outline btn-block">
                    View All Jobs
                  </Link>
                </div>

                <div className="dashboard-section card">
                  <h3 className="section-title-small">My Courses</h3>
                  <div className="courses-preview">
                    {courses.map(course => (
                      <div key={course.id} className="course-preview-item">
                        <h4>{course.title}</h4>
                        <div className="progress-bar">
                          <div className="progress-fill" style={{ width: `${course.progress}%` }}></div>
                        </div>
                        <span className="progress-text">{course.progress}% Complete</span>
                      </div>
                    ))}
                  </div>
                  <Link to="/courses" className="btn btn-outline btn-block">
                    Browse Courses
                  </Link>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'saved' && (
            <div className="dashboard-content">
              <div className="jobs-list">
                {savedJobs.map(job => (
                  <div key={job.id} className="job-card card">
                    <div className="job-header">
                      <div className="job-info">
                        <h3 className="job-title">{job.title}</h3>
                        <p className="job-company">{job.company}</p>
                        <div className="job-meta">
                          <span className="job-location">
                            <i className="fas fa-map-marker-alt"></i> {job.location}
                          </span>
                        </div>
                      </div>
                      <div className="job-salary">{job.salary}</div>
                    </div>
                    <div className="job-footer">
                      <span className="job-posted">Saved {job.savedDate}</span>
                      <div className="job-actions">
                        <button className="btn btn-outline">
                          <i className="fas fa-trash"></i> Remove
                        </button>
                        <button className="btn btn-primary">Apply Now</button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'applied' && (
            <div className="dashboard-content">
              <div className="jobs-list">
                {appliedJobs.map(job => (
                  <div key={job.id} className="job-card card">
                    <div className="job-header">
                      <div className="job-info">
                        <h3 className="job-title">{job.title}</h3>
                        <p className="job-company">{job.company}</p>
                        <div className="job-meta">
                          <span className="job-location">
                            <i className="fas fa-map-marker-alt"></i> {job.location}
                          </span>
                          <span className={`badge ${job.status === 'Interview Scheduled' ? 'badge-success' : 'badge-warning'}`}>
                            {job.status}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="job-footer">
                      <span className="job-posted">Applied {job.appliedDate}</span>
                      <button className="btn btn-outline">View Details</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'recommended' && (
            <div className="dashboard-content">
              <div className="jobs-list">
                {recommendedJobs.map(job => (
                  <div key={job.id} className="job-card card">
                    <div className="job-header">
                      <div className="job-info">
                        <h3 className="job-title">{job.title}</h3>
                        <p className="job-company">{job.company}</p>
                        <div className="job-meta">
                          <span className="job-location">
                            <i className="fas fa-map-marker-alt"></i> {job.location}
                          </span>
                          <span className="match-badge">Match: {job.match}%</span>
                        </div>
                      </div>
                      <div className="job-salary">{job.salary}</div>
                    </div>
                    <div className="job-footer">
                      <div className="job-actions">
                        <button className="btn btn-outline">
                          <i className="far fa-heart"></i> Save
                        </button>
                        <button className="btn btn-primary">Apply Now</button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'courses' && (
            <div className="dashboard-content">
              <div className="courses-list">
                {courses.map(course => (
                  <div key={course.id} className="course-card card">
                    <div className="course-header">
                      <div className="course-info">
                        <h3 className="course-title">{course.title}</h3>
                        <p className="course-instructor">by {course.instructor}</p>
                      </div>
                      <Link to={`/courses/${course.id}`} className="btn btn-primary">
                        Continue Learning
                      </Link>
                    </div>
                    <div className="course-progress">
                      <div className="progress-bar">
                        <div className="progress-fill" style={{ width: `${course.progress}%` }}></div>
                      </div>
                      <span className="progress-text">{course.progress}% Complete</span>
                    </div>
                  </div>
                ))}
              </div>
              <Link to="/courses" className="btn btn-outline btn-block" style={{ marginTop: '2rem' }}>
                <i className="fas fa-plus"></i> Browse More Courses
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default JobSeekerDashboard;

