import React from 'react';
import { Navigate } from 'react-router-dom';

const PublicRoute = ({ children, redirectIfAuthenticated = false, redirectRole = null }) => {
  // Check for user authentication
  const userData = localStorage.getItem('user');
  const employerData = localStorage.getItem('employer');
  
  const user = userData ? JSON.parse(userData) : null;
  const employer = employerData ? JSON.parse(employerData) : null;

  // If redirect is enabled and user is authenticated
  if (redirectIfAuthenticated) {
    // If job seeker is logged in and trying to access job seeker login/register
    if (user && redirectRole === 'jobseeker') {
      return <Navigate to="/jobseeker/dashboard" replace />;
    }
    
    // If employer is logged in and trying to access employer login/register
    if (employer && redirectRole === 'employer') {
      return <Navigate to="/employer/dashboard" replace />;
    }
    
    // If any user is logged in and trying to access login/register
    if ((user || employer) && !redirectRole) {
      if (user) {
        return <Navigate to="/jobseeker/dashboard" replace />;
      }
      if (employer) {
        return <Navigate to="/employer/dashboard" replace />;
      }
    }
  }

  return children;
};

export default PublicRoute;

