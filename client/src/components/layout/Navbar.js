import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './Navbar.css';

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [employer, setEmployer] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    // Check for logged in user or employer
    const userData = localStorage.getItem('user');
    const employerData = localStorage.getItem('employer');
    
    if (userData) {
      setUser(JSON.parse(userData));
    }
    if (employerData) {
      setEmployer(JSON.parse(employerData));
    }

    // Listen for storage changes (when user logs in/out in another tab)
    const handleStorageChange = () => {
      const newUserData = localStorage.getItem('user');
      const newEmployerData = localStorage.getItem('employer');
      setUser(newUserData ? JSON.parse(newUserData) : null);
      setEmployer(newEmployerData ? JSON.parse(newEmployerData) : null);
    };

    // Listen for auth changes (when user logs in/out in same tab)
    const handleAuthChange = () => {
      const newUserData = localStorage.getItem('user');
      const newEmployerData = localStorage.getItem('employer');
      setUser(newUserData ? JSON.parse(newUserData) : null);
      setEmployer(newEmployerData ? JSON.parse(newEmployerData) : null);
    };

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('authChange', handleAuthChange);
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('authChange', handleAuthChange);
    };
  }, []);

  const handleSignOut = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('employer');
    localStorage.removeItem('token');
    setUser(null);
    setEmployer(null);
    navigate('/');
  };

  const isLoggedIn = user || employer;
  const currentUser = user || employer;

  return (
    <nav className="navbar">
      <div className="container">
        <div className="navbar-content">
          <Link to="/" className="navbar-brand">
            <i className="fas fa-briefcase"></i>
            <span>HarmoviaJobs</span>
          </Link>

          <div className={`navbar-menu ${isMenuOpen ? 'active' : ''}`}>
            <Link to="/" className="navbar-link">Home</Link>
            {isLoggedIn && user && (
              <Link to="/jobseeker/search" className="navbar-link">Find Jobs</Link>
            )}
            {isLoggedIn && employer && (
              <Link to="/employer/post-job" className="navbar-link">Post Job</Link>
            )}
            {!isLoggedIn && (
              <Link to="/jobseeker/search" className="navbar-link">Find Jobs</Link>
            )}
            <Link to="/courses" className="navbar-link">Learn</Link>
            
            {!isLoggedIn && (
              <>
                <div className="navbar-dropdown">
                  <button className="navbar-link">
                    For Job Seekers <i className="fas fa-chevron-down"></i>
                  </button>
                  <div className="dropdown-menu">
                    <Link to="/jobseeker/login" className="dropdown-item">Login</Link>
                    <Link to="/jobseeker/register" className="dropdown-item">Sign Up</Link>
                    <Link to="/jobseeker/dashboard" className="dropdown-item">Dashboard</Link>
                  </div>
                </div>

                <div className="navbar-dropdown">
                  <button className="navbar-link">
                    For Employers <i className="fas fa-chevron-down"></i>
                  </button>
                  <div className="dropdown-menu">
                    <Link to="/employer/login" className="dropdown-item">Login</Link>
                    <Link to="/employer/register" className="dropdown-item">Sign Up</Link>
                    <Link to="/employer/dashboard" className="dropdown-item">Dashboard</Link>
                  </div>
                </div>
              </>
            )}
          </div>

          <div className="navbar-actions">
            {isLoggedIn ? (
              <div 
                className="navbar-profile-dropdown"
                onMouseEnter={() => setIsProfileMenuOpen(true)}
                onMouseLeave={() => setIsProfileMenuOpen(false)}
              >
                <button className="navbar-profile-btn">
                  <div className="profile-avatar-small">
                    <i className="fas fa-user"></i>
                  </div>
                  <span className="profile-name-small">
                    {user ? user.fullName : employer?.companyName}
                  </span>
                  <i className="fas fa-chevron-down"></i>
                </button>
                <div className={`profile-dropdown-menu ${isProfileMenuOpen ? 'active' : ''}`}>
                  {user && (
                    <>
                      <Link to="/jobseeker/dashboard" className="dropdown-item">
                        <i className="fas fa-chart-line"></i> Dashboard
                      </Link>
                      <Link to="/jobseeker/profile" className="dropdown-item">
                        <i className="fas fa-user"></i> Profile
                      </Link>
                      <Link to="/jobseeker/search" className="dropdown-item">
                        <i className="fas fa-search"></i> Find Jobs
                      </Link>
                    </>
                  )}
                  {employer && (
                    <>
                      <Link to="/employer/dashboard" className="dropdown-item">
                        <i className="fas fa-chart-line"></i> Dashboard
                      </Link>
                      <Link to="/employer/profile" className="dropdown-item">
                        <i className="fas fa-building"></i> Company Profile
                      </Link>
                      <Link to="/employer/post-job" className="dropdown-item">
                        <i className="fas fa-plus"></i> Post Job
                      </Link>
                    </>
                  )}
                  <div className="dropdown-divider"></div>
                  <button 
                    onClick={handleSignOut}
                    className="dropdown-item dropdown-item-danger"
                  >
                    <i className="fas fa-sign-out-alt"></i> Sign Out
                  </button>
                </div>
              </div>
            ) : (
              <>
                <Link to="/jobseeker/login" className="btn btn-outline">Sign In</Link>
                <Link to="/jobseeker/register" className="btn btn-primary">Get Started</Link>
              </>
            )}
          </div>

          <button 
            className="navbar-toggle"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            aria-label="Toggle menu"
          >
            <i className={`fas ${isMenuOpen ? 'fa-times' : 'fa-bars'}`}></i>
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;

