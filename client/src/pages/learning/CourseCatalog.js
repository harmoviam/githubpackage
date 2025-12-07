import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { coursesAPI } from '../../services/api';
import { formatINR } from '../../utils/currency';
import './CourseCatalog.css';

const CourseCatalog = () => {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  const categories = [
    { id: 'all', name: 'All Courses', icon: 'fas fa-th' },
    { id: 'tech', name: 'Technology', icon: 'fas fa-laptop-code' },
    { id: 'business', name: 'Business', icon: 'fas fa-briefcase' },
    { id: 'design', name: 'Design', icon: 'fas fa-palette' },
    { id: 'marketing', name: 'Marketing', icon: 'fas fa-bullhorn' }
  ];

  useEffect(() => {
    fetchCourses();
  }, [selectedCategory]);

  const fetchCourses = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const filters = selectedCategory !== 'all' ? { category: selectedCategory } : {};
      const coursesData = await coursesAPI.getAll(filters);
      
      // Map database fields to component fields
      const mappedCourses = coursesData.map(course => ({
        id: course.id,
        title: course.title,
        instructor: course.instructor,
        category: course.category,
        duration: course.duration,
        students: course.students_count || course.students || 0,
        rating: course.rating || 0,
        price: parseFloat(course.price) || 0,
        image: course.image_url || null,
        description: course.description
      }));
      
      setCourses(mappedCourses);
    } catch (err) {
      console.error('Error fetching courses:', err);
      setError(err.message || 'Failed to load courses');
    } finally {
      setLoading(false);
    }
  };

  // Filter courses by search query
  const filteredCourses = courses.filter(course => {
    const matchesCategory = selectedCategory === 'all' || course.category === selectedCategory;
    const matchesSearch = !searchQuery || 
      course.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      course.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      course.instructor.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="course-catalog-page">
      <div className="page-header">
        <div className="container">
          <h1>Online Learning Center</h1>
          <p>Enhance your skills with our comprehensive course library</p>
        </div>
      </div>

      <div className="section">
        <div className="container">
          <div className="catalog-layout">
            <div className="categories-sidebar">
              <div className="categories-card card">
                <h3 className="categories-title">
                  <i className="fas fa-list"></i> Categories
                </h3>
                <div className="categories-list">
                  {categories.map(category => (
                    <button
                      key={category.id}
                      className={`category-item ${selectedCategory === category.id ? 'active' : ''}`}
                      onClick={() => setSelectedCategory(category.id)}
                    >
                      <i className={category.icon}></i>
                      <span>{category.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="courses-content">
              <div className="courses-header">
                <h2 className="courses-count">
                  {loading ? 'Loading...' : `${filteredCourses.length} Courses Available`}
                </h2>
                <div className="search-box">
                  <i className="fas fa-search"></i>
                  <input 
                    type="text" 
                    placeholder="Search courses..." 
                    className="search-input"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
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
                  <p style={{ marginTop: '1rem', color: 'var(--gray-600)' }}>Loading courses...</p>
                </div>
              ) : filteredCourses.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '3rem' }}>
                  <i className="fas fa-book-open" style={{ fontSize: '3rem', color: 'var(--gray-400)', marginBottom: '1rem' }}></i>
                  <p style={{ color: 'var(--gray-600)', fontSize: '1.125rem' }}>
                    {searchQuery ? 'No courses found matching your search.' : 'No courses available in this category.'}
                  </p>
                </div>
              ) : (
                <div className="courses-grid grid grid-3">
                  {filteredCourses.map(course => (
                  <div key={course.id} className="course-card card">
                    <div className="course-image">
                      <div className="course-placeholder">
                        <i className="fas fa-graduation-cap"></i>
                      </div>
                      <div className="course-badge">Popular</div>
                    </div>
                    <div className="course-content">
                      <div className="course-category">
                        <span className="badge badge-primary">{categories.find(c => c.id === course.category)?.name}</span>
                      </div>
                      <h3 className="course-title">{course.title}</h3>
                      <p className="course-instructor">by {course.instructor}</p>
                      <p className="course-description">{course.description}</p>
                      <div className="course-meta">
                        <span className="course-duration">
                          <i className="fas fa-clock"></i> {course.duration}
                        </span>
                        <span className="course-students">
                          <i className="fas fa-users"></i> {course.students.toLocaleString()}
                        </span>
                        <span className="course-rating">
                          <i className="fas fa-star"></i> {course.rating}
                        </span>
                      </div>
                      <div className="course-footer">
                        <div className="course-price">{formatINR(course.price)}</div>
                        <Link to={`/courses/${course.id}`} className="btn btn-primary">
                          View Course
                        </Link>
                      </div>
                    </div>
                  </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CourseCatalog;


