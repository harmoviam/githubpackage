import React from 'react';
import { Link } from 'react-router-dom';
import './Home.css';

const Home = () => {
  return (
    <div className="home">
      {/* Hero Section */}
      <section className="hero">
        <div className="container">
          <div className="hero-content">
            <h1 className="hero-title">
              Find Your Dream Job & <span className="gradient-text">Build Your Career</span>
            </h1>
            <p className="hero-subtitle">
              Connect with top employers, discover opportunities, and enhance your skills with our comprehensive learning platform.
            </p>
            <div className="hero-actions">
              <Link to="/jobseeker/search" className="btn btn-primary btn-large">
                <i className="fas fa-search"></i>
                Browse Jobs
              </Link>
              <Link to="/courses" className="btn btn-secondary btn-large">
                <i className="fas fa-graduation-cap"></i>
                Explore Courses
              </Link>
            </div>
            <div className="hero-stats">
              <div className="stat-item">
                <div className="stat-number">10K+</div>
                <div className="stat-label">Active Jobs</div>
              </div>
              <div className="stat-item">
                <div className="stat-number">50K+</div>
                <div className="stat-label">Job Seekers</div>
              </div>
              <div className="stat-item">
                <div className="stat-number">5K+</div>
                <div className="stat-label">Companies</div>
              </div>
              <div className="stat-item">
                <div className="stat-number">200+</div>
                <div className="stat-label">Courses</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="section features-section">
        <div className="container">
          <h2 className="section-title">Why Choose HarmoviaJobs?</h2>
          <p className="section-subtitle">
            Everything you need to advance your career in one place
          </p>
          <div className="grid grid-3">
            <div className="feature-card card">
              <div className="feature-icon">
                <i className="fas fa-search"></i>
              </div>
              <h3 className="feature-title">Smart Job Search</h3>
              <p className="feature-description">
                Find jobs that match your skills and preferences with our advanced filtering system.
              </p>
            </div>
            <div className="feature-card card">
              <div className="feature-icon">
                <i className="fas fa-user-tie"></i>
              </div>
              <h3 className="feature-title">Professional Profile</h3>
              <p className="feature-description">
                Create a standout profile with resume upload, skills, and experience showcase.
              </p>
            </div>
            <div className="feature-card card">
              <div className="feature-icon">
                <i className="fas fa-graduation-cap"></i>
              </div>
              <h3 className="feature-title">Online Learning</h3>
              <p className="feature-description">
                Enhance your skills with our comprehensive course library and earn certificates.
              </p>
            </div>
            <div className="feature-card card">
              <div className="feature-icon">
                <i className="fas fa-bell"></i>
              </div>
              <h3 className="feature-title">Job Alerts</h3>
              <p className="feature-description">
                Get notified about new job opportunities that match your profile.
              </p>
            </div>
            <div className="feature-card card">
              <div className="feature-icon">
                <i className="fas fa-chart-line"></i>
              </div>
              <h3 className="feature-title">Career Insights</h3>
              <p className="feature-description">
                Track your applications and get insights to improve your job search strategy.
              </p>
            </div>
            <div className="feature-card card">
              <div className="feature-icon">
                <i className="fas fa-shield-alt"></i>
              </div>
              <h3 className="feature-title">Secure Platform</h3>
              <p className="feature-description">
                Your data is safe with us. We use industry-standard security measures.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section">
        <div className="container">
          <div className="cta-content">
            <h2 className="cta-title">Ready to Start Your Journey?</h2>
            <p className="cta-subtitle">
              Join thousands of job seekers and employers on HarmoviaJobs today
            </p>
            <div className="cta-actions">
              <Link to="/jobseeker/register" className="btn btn-primary btn-large">
                <i className="fas fa-user-plus"></i>
                Sign Up as Job Seeker
              </Link>
              <Link to="/employer/register" className="btn btn-secondary btn-large">
                <i className="fas fa-building"></i>
                Post Jobs as Employer
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;

