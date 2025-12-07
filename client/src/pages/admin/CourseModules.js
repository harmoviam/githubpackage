import React, { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { adminCoursesAPI, coursesAPI } from '../../services/api';
import './CourseModules.css';

const CourseModules = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [course, setCourse] = useState(null);
  const [modules, setModules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [expandedModule, setExpandedModule] = useState(null);
  const [showModuleForm, setShowModuleForm] = useState(false);
  const [showLessonForm, setShowLessonForm] = useState(false);
  const [editingModule, setEditingModule] = useState(null);
  const [editingLesson, setEditingLesson] = useState(null);
  const [selectedModuleId, setSelectedModuleId] = useState(null);

  const [moduleForm, setModuleForm] = useState({ title: '', order_index: '' });
  const [lessonForm, setLessonForm] = useState({ title: '', duration: '', video_url: '', order_index: '' });

  useEffect(() => {
    fetchCourse();
    fetchModules();
  }, [id]);

  const fetchCourse = async () => {
    try {
      const courseData = await coursesAPI.getById(id);
      setCourse(courseData);
    } catch (err) {
      setError(err.message || 'Failed to load course');
    }
  };

  const fetchModules = async () => {
    try {
      setLoading(true);
      const modulesData = await adminCoursesAPI.getModules(id);
      // Fetch lessons for each module
      const modulesWithLessons = await Promise.all(
        modulesData.map(async (module) => {
          try {
            const lessons = await adminCoursesAPI.getLessons(id, module.id);
            return { ...module, lessons: lessons || [] };
          } catch (err) {
            return { ...module, lessons: [] };
          }
        })
      );
      setModules(modulesWithLessons);
    } catch (err) {
      setError(err.message || 'Failed to load modules');
      console.error('Error fetching modules:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleModuleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingModule) {
        await adminCoursesAPI.updateModule(id, editingModule.id, moduleForm);
        alert('Module updated successfully!');
      } else {
        await adminCoursesAPI.createModule(id, moduleForm);
        alert('Module created successfully!');
      }
      setShowModuleForm(false);
      setEditingModule(null);
      setModuleForm({ title: '', order_index: '' });
      fetchModules();
    } catch (err) {
      alert(`Failed to save module: ${err.message}`);
    }
  };

  const handleLessonSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingLesson) {
        await adminCoursesAPI.updateLesson(id, selectedModuleId, editingLesson.id, lessonForm);
        alert('Lesson updated successfully!');
      } else {
        await adminCoursesAPI.createLesson(id, selectedModuleId, lessonForm);
        alert('Lesson created successfully!');
      }
      setShowLessonForm(false);
      setEditingLesson(null);
      setSelectedModuleId(null);
      setLessonForm({ title: '', duration: '', video_url: '', order_index: '' });
      fetchModules();
    } catch (err) {
      alert(`Failed to save lesson: ${err.message}`);
    }
  };

  const handleDeleteModule = async (moduleId) => {
    if (!window.confirm('Are you sure you want to delete this module? All lessons in this module will also be deleted.')) {
      return;
    }
    try {
      await adminCoursesAPI.deleteModule(id, moduleId);
      alert('Module deleted successfully!');
      fetchModules();
    } catch (err) {
      alert(`Failed to delete module: ${err.message}`);
    }
  };

  const handleDeleteLesson = async (moduleId, lessonId) => {
    if (!window.confirm('Are you sure you want to delete this lesson?')) {
      return;
    }
    try {
      await adminCoursesAPI.deleteLesson(id, moduleId, lessonId);
      alert('Lesson deleted successfully!');
      fetchModules();
    } catch (err) {
      alert(`Failed to delete lesson: ${err.message}`);
    }
  };

  const openModuleForm = (module = null) => {
    if (module) {
      setEditingModule(module);
      setModuleForm({ title: module.title, order_index: module.order_index });
    } else {
      setEditingModule(null);
      setModuleForm({ title: '', order_index: '' });
    }
    setShowModuleForm(true);
  };

  const openLessonForm = (moduleId, lesson = null) => {
    setSelectedModuleId(moduleId);
    if (lesson) {
      setEditingLesson(lesson);
      setLessonForm({
        title: lesson.title,
        duration: lesson.duration || '',
        video_url: lesson.video_url || '',
        order_index: lesson.order_index
      });
    } else {
      setEditingLesson(null);
      setLessonForm({ title: '', duration: '', video_url: '', order_index: '' });
    }
    setShowLessonForm(true);
  };

  if (loading) {
    return (
      <div className="admin-page">
        <div className="container" style={{ padding: '3rem', textAlign: 'center' }}>
          <i className="fas fa-spinner fa-spin" style={{ fontSize: '2rem' }}></i>
          <p>Loading...</p>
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
              <h1>Manage Course: {course?.title}</h1>
              <p>Add and manage modules and lessons</p>
            </div>
            <div style={{ display: 'flex', gap: '1rem' }}>
              <button
                className="btn btn-primary"
                onClick={() => openModuleForm()}
              >
                <i className="fas fa-plus"></i> Add Module
              </button>
              <Link to="/admin/courses" className="btn btn-outline">
                <i className="fas fa-arrow-left"></i> Back
              </Link>
            </div>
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

          {/* Module Form Modal */}
          {showModuleForm && (
            <div className="modal-overlay" onClick={() => setShowModuleForm(false)}>
              <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                  <h3>{editingModule ? 'Edit Module' : 'Create New Module'}</h3>
                  <button className="modal-close" onClick={() => setShowModuleForm(false)}>
                    <i className="fas fa-times"></i>
                  </button>
                </div>
                <form onSubmit={handleModuleSubmit}>
                  <div className="input-group">
                    <label className="input-label">Module Title *</label>
                    <input
                      type="text"
                      className="input-field"
                      value={moduleForm.title}
                      onChange={(e) => setModuleForm({ ...moduleForm, title: e.target.value })}
                      required
                      placeholder="e.g., Introduction to React"
                    />
                  </div>
                  <div className="input-group">
                    <label className="input-label">Order Index</label>
                    <input
                      type="number"
                      className="input-field"
                      value={moduleForm.order_index}
                      onChange={(e) => setModuleForm({ ...moduleForm, order_index: e.target.value })}
                      placeholder="Leave empty for auto"
                    />
                  </div>
                  <div className="form-actions">
                    <button type="button" className="btn btn-outline" onClick={() => setShowModuleForm(false)}>
                      Cancel
                    </button>
                    <button type="submit" className="btn btn-primary">
                      {editingModule ? 'Update' : 'Create'} Module
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* Lesson Form Modal */}
          {showLessonForm && (
            <div className="modal-overlay" onClick={() => setShowLessonForm(false)}>
              <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                  <h3>{editingLesson ? 'Edit Lesson' : 'Create New Lesson'}</h3>
                  <button className="modal-close" onClick={() => setShowLessonForm(false)}>
                    <i className="fas fa-times"></i>
                  </button>
                </div>
                <form onSubmit={handleLessonSubmit}>
                  <div className="input-group">
                    <label className="input-label">Lesson Title *</label>
                    <input
                      type="text"
                      className="input-field"
                      value={lessonForm.title}
                      onChange={(e) => setLessonForm({ ...lessonForm, title: e.target.value })}
                      required
                      placeholder="e.g., Getting Started with React"
                    />
                  </div>
                  <div className="input-group">
                    <label className="input-label">Duration</label>
                    <input
                      type="text"
                      className="input-field"
                      value={lessonForm.duration}
                      onChange={(e) => setLessonForm({ ...lessonForm, duration: e.target.value })}
                      placeholder="e.g., 15 minutes"
                    />
                  </div>
                  <div className="input-group">
                    <label className="input-label">Video URL</label>
                    <input
                      type="url"
                      className="input-field"
                      value={lessonForm.video_url}
                      onChange={(e) => setLessonForm({ ...lessonForm, video_url: e.target.value })}
                      placeholder="YouTube or Vimeo URL"
                    />
                  </div>
                  <div className="input-group">
                    <label className="input-label">Order Index</label>
                    <input
                      type="number"
                      className="input-field"
                      value={lessonForm.order_index}
                      onChange={(e) => setLessonForm({ ...lessonForm, order_index: e.target.value })}
                      placeholder="Leave empty for auto"
                    />
                  </div>
                  <div className="form-actions">
                    <button type="button" className="btn btn-outline" onClick={() => setShowLessonForm(false)}>
                      Cancel
                    </button>
                    <button type="submit" className="btn btn-primary">
                      {editingLesson ? 'Update' : 'Create'} Lesson
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* Modules List */}
          <div className="modules-admin-container">
            {modules.length === 0 ? (
              <div className="empty-state card">
                <i className="fas fa-folder-open" style={{ fontSize: '3rem', color: 'var(--gray-400)', marginBottom: '1rem' }}></i>
                <p>No modules yet. Create your first module!</p>
                <button className="btn btn-primary" onClick={() => openModuleForm()}>
                  <i className="fas fa-plus"></i> Add Module
                </button>
              </div>
            ) : (
              modules.map((module, index) => (
                <div key={module.id} className="module-admin-card card">
                  <div className="module-admin-header">
                    <div className="module-admin-info">
                      <h3>
                        <span className="module-number">Module {index + 1}:</span> {module.title}
                      </h3>
                      <span className="module-stats">
                        {module.lessons?.length || 0} lesson(s)
                      </span>
                    </div>
                    <div className="module-admin-actions">
                      <button
                        className="btn btn-sm btn-outline"
                        onClick={() => openLessonForm(module.id)}
                        title="Add Lesson"
                      >
                        <i className="fas fa-plus"></i> Add Lesson
                      </button>
                      <button
                        className="btn btn-sm btn-outline"
                        onClick={() => openModuleForm(module)}
                        title="Edit Module"
                      >
                        <i className="fas fa-edit"></i>
                      </button>
                      <button
                        className="btn btn-sm btn-outline btn-danger"
                        onClick={() => handleDeleteModule(module.id)}
                        title="Delete Module"
                      >
                        <i className="fas fa-trash"></i>
                      </button>
                      <button
                        className="btn btn-sm btn-outline"
                        onClick={() => setExpandedModule(expandedModule === module.id ? null : module.id)}
                        title="Toggle Lessons"
                      >
                        <i className={`fas fa-chevron-${expandedModule === module.id ? 'up' : 'down'}`}></i>
                      </button>
                    </div>
                  </div>

                  {expandedModule === module.id && (
                    <div className="lessons-admin-list">
                      {module.lessons && module.lessons.length > 0 ? (
                        module.lessons.map((lesson, lessonIndex) => (
                          <div key={lesson.id} className="lesson-admin-item">
                            <div className="lesson-admin-info">
                              <span className="lesson-number">{lessonIndex + 1}.</span>
                              <div>
                                <h4>{lesson.title}</h4>
                                {lesson.duration && (
                                  <span className="lesson-meta">
                                    <i className="fas fa-clock"></i> {lesson.duration}
                                  </span>
                                )}
                                {lesson.video_url && (
                                  <span className="lesson-meta">
                                    <i className="fas fa-video"></i> Video
                                  </span>
                                )}
                              </div>
                            </div>
                            <div className="lesson-admin-actions">
                              <button
                                className="btn btn-sm btn-outline"
                                onClick={() => openLessonForm(module.id, lesson)}
                                title="Edit Lesson"
                              >
                                <i className="fas fa-edit"></i>
                              </button>
                              <button
                                className="btn btn-sm btn-outline btn-danger"
                                onClick={() => handleDeleteLesson(module.id, lesson.id)}
                                title="Delete Lesson"
                              >
                                <i className="fas fa-trash"></i>
                              </button>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="empty-lessons">
                          <p>No lessons in this module yet.</p>
                          <button
                            className="btn btn-sm btn-primary"
                            onClick={() => openLessonForm(module.id)}
                          >
                            <i className="fas fa-plus"></i> Add First Lesson
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CourseModules;

