import React from 'react';
import { Navigate } from 'react-router-dom';

const ProtectedRoute = ({ children, requiredRole = null }) => {
  // Check for user authentication
  const userData = localStorage.getItem('user');
  const employerData = localStorage.getItem('employer');
  
  const user = userData ? JSON.parse(userData) : null;
  const employer = employerData ? JSON.parse(employerData) : null;

  // If no authentication required, allow access
  if (!requiredRole) {
    return children;
  }

  // If role is 'jobseeker', check for user
  if (requiredRole === 'jobseeker') {
    // If employer is logged in, redirect to employer dashboard (wrong role)
    if (employer) {
      return <Navigate to="/employer/dashboard" replace />;
    }
    // If no user is logged in, redirect to job seeker login
    if (!user) {
      return <Navigate to="/jobseeker/login" replace />;
    }
    return children;
  }

  // If role is 'employer', check for employer
  if (requiredRole === 'employer') {
    // If user (job seeker) is logged in, redirect to job seeker dashboard (wrong role)
    if (user) {
      return <Navigate to="/jobseeker/dashboard" replace />;
    }
    // If no employer is logged in, redirect to employer login
    if (!employer) {
      return <Navigate to="/employer/login" replace />;
    }
    return children;
  }

  // If role is 'any' (authenticated user of any type)
  if (requiredRole === 'any') {
    if (!user && !employer) {
      // Redirect to home if not authenticated
      return <Navigate to="/" replace />;
    }
    return children;
  }

  return children;
};

export default ProtectedRoute;

