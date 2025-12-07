import React from 'react';
import { Link } from 'react-router-dom';
import './Footer.css';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-content">
          <div className="footer-section">
            <h3 className="footer-brand">
              <i className="fas fa-briefcase"></i>
              HarmoviaJobs
            </h3>
            <p className="footer-description">
              Your gateway to career success. Find your dream job and enhance your skills with our comprehensive learning platform.
            </p>
            <div className="footer-social">
              <a href="#" className="social-link" aria-label="Facebook">
                <i className="fab fa-facebook"></i>
              </a>
              <a href="#" className="social-link" aria-label="Twitter">
                <i className="fab fa-twitter"></i>
              </a>
              <a href="#" className="social-link" aria-label="LinkedIn">
                <i className="fab fa-linkedin"></i>
              </a>
              <a href="#" className="social-link" aria-label="Instagram">
                <i className="fab fa-instagram"></i>
              </a>
            </div>
          </div>

          <div className="footer-section">
            <h4 className="footer-title">For Job Seekers</h4>
            <ul className="footer-links">
              <li><Link to="/jobseeker/search">Browse Jobs</Link></li>
              <li><Link to="/jobseeker/register">Create Account</Link></li>
              <li><Link to="/jobseeker/dashboard">Dashboard</Link></li>
              <li><Link to="/courses">Online Courses</Link></li>
            </ul>
          </div>

          <div className="footer-section">
            <h4 className="footer-title">For Employers</h4>
            <ul className="footer-links">
              <li><Link to="/employer/register">Post a Job</Link></li>
              <li><Link to="/employer/dashboard">Employer Dashboard</Link></li>
              <li><Link to="/employer/login">Sign In</Link></li>
            </ul>
          </div>

          <div className="footer-section">
            <h4 className="footer-title">Resources</h4>
            <ul className="footer-links">
              <li><Link to="/courses">Learning Center</Link></li>
              <li><a href="#">Career Tips</a></li>
              <li><a href="#">Blog</a></li>
              <li><a href="#">Help Center</a></li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <p>&copy; 2024 HarmoviaJobs. All rights reserved.</p>
          <div className="footer-legal">
            <a href="#">Privacy Policy</a>
            <a href="#">Terms of Service</a>
            <a href="#">Cookie Policy</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

