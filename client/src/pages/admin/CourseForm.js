import React, { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { adminCoursesAPI, coursesAPI } from '../../services/api';
import './CourseForm.css';

const CourseForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = !!id;
  
  const [formData, setFormData] = useState({
    title: '',
    instructor: '',
    category: 'tech',
    duration: '',
    price: '',
    description: '',
    image_url: '',
    rating: '',
    students_count: ''
  });
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [loadingCourse, setLoadingCourse] = useState(isEdit);

  useEffect(() => {
    if (isEdit) {
      fetchCourse();
    }
  }, [id]);

  const fetchCourse = async () => {
    try {
      setLoadingCourse(true);
      const course = await coursesAPI.getById(id);
      setFormData({
        title: course.title || '',
        instructor: course.instructor || '',
        category: course.category || 'tech',
        duration: course.duration || '',
        price: course.price || '',
        description: course.description || '',
        image_url: course.image_url || '',
        rating: course.rating || '',
        students_count: course.students_count || ''
      });
    } catch (err) {
      setError(err.message || 'Failed to load course');
      console.error('Error fetching course:', err);
    } finally {
      setLoadingCourse(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const submitData = {
        ...formData,
        price: parseFloat(formData.price) || 0,
        rating: formData.rating ? parseFloat(formData.rating) : undefined,
        students_count: formData.students_count ? parseInt(formData.students_count) : undefined
      };

      if (isEdit) {
        await adminCoursesAPI.update(id, submitData);
        alert('Course updated successfully!');
      } else {
        await adminCoursesAPI.create(submitData);
        alert('Course created successfully!');
      }
      
      navigate('/admin/courses');
    } catch (err) {
      setError(err.message || 'Failed to save course');
      console.error('Error saving course:', err);
    } finally {
      setLoading(false);
    }
  };

  const categories = [
    { value: 'tech', label: 'Technology' },
    { value: 'business', label: 'Business' },
    { value: 'design', label: 'Design' },
    { value: 'marketing', label: 'Marketing' }
  ];

  if (loadingCourse) {
    return (
      <div className="admin-page">
        <div className="container" style={{ padding: '3rem', textAlign: 'center' }}>
          <i className="fas fa-spinner fa-spin" style={{ fontSize: '2rem' }}></i>
          <p>Loading course...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-page">
      <div className="page-header">
        <div className="container">
          <div className="page-header-content">
            <div>
              <h1>{isEdit ? 'Edit Course' : 'Create New Course'}</h1>
              <p>{isEdit ? 'Update course information' : 'Add a new course to the catalog'}</p>
            </div>
            <Link to="/admin/courses" className="btn btn-outline">
              <i className="fas fa-arrow-left"></i> Back to Courses
            </Link>
          </div>
        </div>
      </div>

      <div className="section">
        <div className="container">
          <div className="form-container">
            <div className="form-card card">
              {error && (
                <div className="alert alert-error">
                  <i className="fas fa-exclamation-circle"></i> {error}
                </div>
              )}

              <form onSubmit={handleSubmit}>
                <div className="form-grid">
                  <div className="input-group">
                    <label className="input-label">
                      <i className="fas fa-book"></i> Course Title *
                    </label>
                    <input
                      type="text"
                      name="title"
                      className="input-field"
                      value={formData.title}
                      onChange={handleChange}
                      required
                      placeholder="e.g., Advanced React Patterns"
                    />
                  </div>

                  <div className="input-group">
                    <label className="input-label">
                      <i className="fas fa-user"></i> Instructor *
                    </label>
                    <input
                      type="text"
                      name="instructor"
                      className="input-field"
                      value={formData.instructor}
                      onChange={handleChange}
                      required
                      placeholder="e.g., John Smith"
                    />
                  </div>

                  <div className="input-group">
                    <label className="input-label">
                      <i className="fas fa-tag"></i> Category *
                    </label>
                    <select
                      name="category"
                      className="input-field"
                      value={formData.category}
                      onChange={handleChange}
                      required
                    >
                      {categories.map(cat => (
                        <option key={cat.value} value={cat.value}>{cat.label}</option>
                      ))}
                    </select>
                  </div>

                  <div className="input-group">
                    <label className="input-label">
                      <i className="fas fa-clock"></i> Duration
                    </label>
                    <input
                      type="text"
                      name="duration"
                      className="input-field"
                      value={formData.duration}
                      onChange={handleChange}
                      placeholder="e.g., 12 hours"
                    />
                  </div>

                  <div className="input-group">
                    <label className="input-label">
                      <i className="fas fa-rupee-sign"></i> Price (INR) *
                    </label>
                    <input
                      type="number"
                      name="price"
                      className="input-field"
                      value={formData.price}
                      onChange={handleChange}
                      required
                      min="0"
                      step="0.01"
                      placeholder="0.00"
                    />
                  </div>

                  <div className="input-group">
                    <label className="input-label">
                      <i className="fas fa-star"></i> Rating
                    </label>
                    <input
                      type="number"
                      name="rating"
                      className="input-field"
                      value={formData.rating}
                      onChange={handleChange}
                      min="0"
                      max="5"
                      step="0.1"
                      placeholder="0.0 - 5.0"
                    />
                  </div>

                  <div className="input-group">
                    <label className="input-label">
                      <i className="fas fa-users"></i> Students Count
                    </label>
                    <input
                      type="number"
                      name="students_count"
                      className="input-field"
                      value={formData.students_count}
                      onChange={handleChange}
                      min="0"
                      placeholder="0"
                    />
                  </div>

                  <div className="input-group">
                    <label className="input-label">
                      <i className="fas fa-image"></i> Image URL
                    </label>
                    <input
                      type="url"
                      name="image_url"
                      className="input-field"
                      value={formData.image_url}
                      onChange={handleChange}
                      placeholder="https://example.com/image.jpg"
                    />
                  </div>
                </div>

                <div className="input-group">
                  <label className="input-label">
                    <i className="fas fa-align-left"></i> Description *
                  </label>
                  <textarea
                    name="description"
                    className="textarea-field"
                    rows="6"
                    value={formData.description}
                    onChange={handleChange}
                    required
                    placeholder="Describe the course content, learning objectives, and what students will gain..."
                  />
                </div>

                <div className="form-actions">
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={() => navigate('/admin/courses')}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={loading}
                  >
                    {loading ? (
                      <>
                        <i className="fas fa-spinner fa-spin"></i> Saving...
                      </>
                    ) : (
                      <>
                        <i className="fas fa-save"></i> {isEdit ? 'Update Course' : 'Create Course'}
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CourseForm;

