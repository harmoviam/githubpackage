import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import './App.css';

// Layout Components
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';

// Auth Components
import ProtectedRoute from './components/auth/ProtectedRoute';
import PublicRoute from './components/auth/PublicRoute';

// Job Seeker Pages
import Home from './pages/Home';
import JobSeekerLogin from './pages/jobseeker/JobSeekerLogin';
import JobSeekerRegister from './pages/jobseeker/JobSeekerRegister';
import ForgotPasswordJobSeeker from './pages/jobseeker/ForgotPassword';
import ResetPasswordJobSeeker from './pages/jobseeker/ResetPassword';
import JobSeekerProfile from './pages/jobseeker/JobSeekerProfile';
import JobSearch from './pages/jobseeker/JobSearch';
import JobSeekerDashboard from './pages/jobseeker/JobSeekerDashboard';

// Employer Pages
import EmployerLogin from './pages/employer/EmployerLogin';
import EmployerRegister from './pages/employer/EmployerRegister';
import ForgotPasswordEmployer from './pages/employer/ForgotPassword';
import ResetPasswordEmployer from './pages/employer/ResetPassword';
import EmployerProfile from './pages/employer/EmployerProfile';
import PostJob from './pages/employer/PostJob';
import EmployerDashboard from './pages/employer/EmployerDashboard';

// Learning Pages
import CourseCatalog from './pages/learning/CourseCatalog';
import CourseDetail from './pages/learning/CourseDetail';
import Certificate from './pages/learning/Certificate';

// Admin Pages
import CourseAdmin from './pages/admin/CourseAdmin';
import CourseForm from './pages/admin/CourseForm';
import CourseModules from './pages/admin/CourseModules';

function App() {
  return (
    <Router>
      <div className="App">
        <Navbar />
        <main className="main-content">
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<Home />} />
            <Route path="/courses" element={<CourseCatalog />} />
            <Route path="/courses/:id" element={<CourseDetail />} />
            <Route path="/certificate/:id" element={<Certificate />} />
            
            {/* Job Seeker Public Routes (Login/Register) */}
            <Route 
              path="/jobseeker/login" 
              element={
                <PublicRoute redirectIfAuthenticated={true} redirectRole="jobseeker">
                  <JobSeekerLogin />
                </PublicRoute>
              } 
            />
            <Route 
              path="/jobseeker/register" 
              element={
                <PublicRoute redirectIfAuthenticated={true} redirectRole="jobseeker">
                  <JobSeekerRegister />
                </PublicRoute>
              } 
            />
            <Route 
              path="/jobseeker/forgot-password" 
              element={<ForgotPasswordJobSeeker />} 
            />
            <Route 
              path="/jobseeker/reset-password" 
              element={<ResetPasswordJobSeeker />} 
            />
            
            {/* Job Seeker Protected Routes */}
            <Route 
              path="/jobseeker/dashboard" 
              element={
                <ProtectedRoute requiredRole="jobseeker">
                  <JobSeekerDashboard />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/jobseeker/profile" 
              element={
                <ProtectedRoute requiredRole="jobseeker">
                  <JobSeekerProfile />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/jobseeker/search" 
              element={
                <ProtectedRoute requiredRole="jobseeker">
                  <JobSearch />
                </ProtectedRoute>
              } 
            />
            
            {/* Employer Public Routes (Login/Register) */}
            <Route 
              path="/employer/login" 
              element={
                <PublicRoute redirectIfAuthenticated={true} redirectRole="employer">
                  <EmployerLogin />
                </PublicRoute>
              } 
            />
            <Route 
              path="/employer/register" 
              element={
                <PublicRoute redirectIfAuthenticated={true} redirectRole="employer">
                  <EmployerRegister />
                </PublicRoute>
              } 
            />
            <Route 
              path="/employer/forgot-password" 
              element={<ForgotPasswordEmployer />} 
            />
            <Route 
              path="/employer/reset-password" 
              element={<ResetPasswordEmployer />} 
            />
            
            {/* Employer Protected Routes */}
            <Route 
              path="/employer/dashboard" 
              element={
                <ProtectedRoute requiredRole="employer">
                  <EmployerDashboard />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/employer/profile" 
              element={
                <ProtectedRoute requiredRole="employer">
                  <EmployerProfile />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/employer/post-job" 
              element={
                <ProtectedRoute requiredRole="employer">
                  <PostJob />
                </ProtectedRoute>
              } 
            />
            
            {/* Admin Routes (Protected - can be accessed by employers for now) */}
            <Route 
              path="/admin/courses" 
              element={
                <ProtectedRoute requiredRole="employer">
                  <CourseAdmin />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/admin/courses/new" 
              element={
                <ProtectedRoute requiredRole="employer">
                  <CourseForm />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/admin/courses/:id/edit" 
              element={
                <ProtectedRoute requiredRole="employer">
                  <CourseForm />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/admin/courses/:id" 
              element={
                <ProtectedRoute requiredRole="employer">
                  <CourseModules />
                </ProtectedRoute>
              } 
            />
          </Routes>
        </main>
        <Footer />
      </div>
    </Router>
  );
}

export default App;

