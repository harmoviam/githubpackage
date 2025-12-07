import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { adminCoursesAPI } from '../../services/api';
import { formatINR } from '../../utils/currency';
import './CourseAdmin.css';

const CourseAdmin = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await adminCoursesAPI.getAll();
      setCourses(data);
    } catch (err) {
      setError(err.message || 'Failed to load courses');
      console.error('Error fetching courses:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (courseId, courseTitle) => {
    if (deleteConfirm !== courseId) {
      setDeleteConfirm(courseId);
      return;
    }

    try {
      await adminCoursesAPI.delete(courseId);
      setCourses(courses.filter(c => c.id !== courseId));
      setDeleteConfirm(null);
      alert('Course deleted successfully');
    } catch (err) {
      alert(`Failed to delete course: ${err.message}`);
      setDeleteConfirm(null);
    }
  };

  const categories = [
    { id: 'tech', name: 'Technology' },
    { id: 'business', name: 'Business' },
    { id: 'design', name: 'Design' },
    { id: 'marketing', name: 'Marketing' }
  ];

  return (
    <div className="admin-page">
      <div className="page-header">
        <div className="container">
          <div className="page-header-content">
            <div>
              <h1>Course Administration</h1>
              <p>Manage courses, modules, and lessons</p>
            </div>
            <Link to="/admin/courses/new" className="btn btn-primary">
              <i className="fas fa-plus"></i> Create New Course
            </Link>
          </div>
        </div>
      </div>

      <div className="section">
        <div className="container">
          {error && (
            <div className="alert alert-error">
              <i className="fas fa-exclamation-circle"></i> {error}
            </div>
          )}

          {loading ? (
            <div className="loading-state">
              <i className="fas fa-spinner fa-spin"></i> Loading courses...
            </div>
          ) : (
            <div className="admin-table-container card">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Instructor</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Modules</th>
                    <th>Lessons</th>
                    <th>Enrollments</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {courses.length === 0 ? (
                    <tr>
                      <td colSpan="8" style={{ textAlign: 'center', padding: '2rem' }}>
                        <i className="fas fa-book-open" style={{ fontSize: '3rem', color: 'var(--gray-400)', marginBottom: '1rem', display: 'block' }}></i>
                        <p style={{ color: 'var(--gray-600)' }}>No courses found. Create your first course!</p>
                      </td>
                    </tr>
                  ) : (
                    courses.map(course => (
                      <tr key={course.id}>
                        <td>
                          <strong>{course.title}</strong>
                        </td>
                        <td>{course.instructor}</td>
                        <td>
                          <span className="badge badge-primary">
                            {categories.find(c => c.id === course.category)?.name || course.category}
                          </span>
                        </td>
                        <td>{formatINR(course.price)}</td>
                        <td>{course.module_count || 0}</td>
                        <td>{course.lesson_count || 0}</td>
                        <td>{course.enrollment_count || 0}</td>
                        <td>
                          <div className="action-buttons">
                            <Link
                              to={`/admin/courses/${course.id}`}
                              className="btn btn-sm btn-outline"
                              title="Manage Modules & Lessons"
                            >
                              <i className="fas fa-cog"></i>
                            </Link>
                            <Link
                              to={`/admin/courses/${course.id}/edit`}
                              className="btn btn-sm btn-outline"
                              title="Edit Course"
                            >
                              <i className="fas fa-edit"></i>
                            </Link>
                            <button
                              className={`btn btn-sm ${deleteConfirm === course.id ? 'btn-danger' : 'btn-outline'}`}
                              onClick={() => handleDelete(course.id, course.title)}
                              title={deleteConfirm === course.id ? 'Confirm Delete' : 'Delete Course'}
                            >
                              <i className={`fas fa-${deleteConfirm === course.id ? 'check' : 'trash'}`}></i>
                            </button>
                            {deleteConfirm === course.id && (
                              <button
                                className="btn btn-sm btn-outline"
                                onClick={() => setDeleteConfirm(null)}
                                title="Cancel"
                              >
                                <i className="fas fa-times"></i>
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CourseAdmin;

