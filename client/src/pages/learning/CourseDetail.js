import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { coursesAPI } from '../../services/api';
import { formatINR } from '../../utils/currency';
import './CourseDetail.css';

const CourseDetail = () => {
  const { id } = useParams();
  const [activeModule, setActiveModule] = useState(0);
  const [selectedLesson, setSelectedLesson] = useState(null);
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [completedLessons, setCompletedLessons] = useState([]);

  useEffect(() => {
    fetchCourse();
  }, [id]);

  const fetchCourse = async () => {
    try {
      setLoading(true);
      setError(null);
      console.log('Fetching course with ID:', id);
      const courseData = await coursesAPI.getById(id);
      console.log('Course data received:', courseData);
      
      if (!courseData) {
        throw new Error('No course data received');
      }
      
      // Parse modules and lessons if they come as JSON strings
      if (courseData.modules && Array.isArray(courseData.modules)) {
        courseData.modules = courseData.modules.map(module => {
          // Parse lessons if it's a JSON string
          if (module.lessons && typeof module.lessons === 'string') {
            try {
              module.lessons = JSON.parse(module.lessons);
            } catch (e) {
              console.warn('Failed to parse lessons JSON:', e);
              module.lessons = [];
            }
          }
          // Ensure lessons is always an array
          if (!Array.isArray(module.lessons)) {
            module.lessons = [];
          }
          return module;
        });
      } else {
        courseData.modules = [];
      }
      
      setCourse(courseData);
      // Set first lesson as selected by default if available
      if (courseData.modules && courseData.modules.length > 0) {
        const firstModule = courseData.modules[0];
        if (firstModule.lessons && firstModule.lessons.length > 0) {
          setSelectedLesson(firstModule.lessons[0]);
        }
      }
    } catch (err) {
      console.error('Error fetching course:', err);
      console.error('Error details:', {
        message: err.message,
        stack: err.stack,
        courseId: id
      });
      setError(`Failed to load course: ${err.message || 'Please try again.'}`);
    } finally {
      setLoading(false);
    }
  };

  const handleWatchLesson = (lesson) => {
    setSelectedLesson(lesson);
  };

  const getVideoEmbedUrl = (videoUrl) => {
    if (!videoUrl) return null;
    
    // If already in embed format, return as-is
    if (videoUrl.includes('youtube.com/embed/') || videoUrl.includes('player.vimeo.com/video/')) {
      return videoUrl;
    }
    
    // Handle YouTube URLs
    if (videoUrl.includes('youtube.com') || videoUrl.includes('youtu.be')) {
      let videoId = '';
      if (videoUrl.includes('youtube.com/watch?v=')) {
        videoId = videoUrl.split('v=')[1]?.split('&')[0];
      } else if (videoUrl.includes('youtu.be/')) {
        videoId = videoUrl.split('youtu.be/')[1]?.split('?')[0];
      } else if (videoUrl.includes('youtube.com/embed/')) {
        videoId = videoUrl.split('embed/')[1]?.split('?')[0];
      }
      return videoId ? `https://www.youtube.com/embed/${videoId}` : null;
    }
    
    // Handle Vimeo URLs
    if (videoUrl.includes('vimeo.com')) {
      const videoId = videoUrl.split('vimeo.com/')[1]?.split('?')[0];
      return videoId ? `https://player.vimeo.com/video/${videoId}` : null;
    }
    
    // Return as-is for direct video URLs
    return videoUrl;
  };

  const toggleLessonComplete = async (lessonId) => {
    try {
      if (completedLessons.includes(lessonId)) {
        setCompletedLessons(completedLessons.filter(id => id !== lessonId));
      } else {
        setCompletedLessons([...completedLessons, lessonId]);
        // Mark lesson as completed via API
        if (selectedLesson) {
          await coursesAPI.completeLesson(id, selectedLesson.id, { userId: 1 }); // TODO: Get actual userId
        }
      }
    } catch (err) {
      console.error('Error toggling lesson completion:', err);
    }
  };

  if (loading) {
    return (
      <div className="course-detail-page">
        <div className="container" style={{ padding: '2rem', textAlign: 'center' }}>
          <p>Loading course...</p>
        </div>
      </div>
    );
  }

  if (error || !course) {
    return (
      <div className="course-detail-page">
        <div className="container" style={{ padding: '2rem', textAlign: 'center' }}>
          <p style={{ color: 'red' }}>{error || 'Course not found'}</p>
        </div>
      </div>
    );
  }

  const totalLessons = course.modules?.reduce((acc, module) => {
    return acc + (module.lessons?.length || 0);
  }, 0) || 0;
  const progress = totalLessons > 0 ? (completedLessons.length / totalLessons) * 100 : 0;

  return (
    <div className="course-detail-page">
      <div className="page-header">
        <div className="container">
          <div className="course-header-content">
              <div className="course-header-info">
              {course.category && (
                <span className="course-category-badge badge badge-primary">{course.category}</span>
              )}
              <h1>{course.title || course.name}</h1>
              {course.instructor && (
                <p className="course-instructor-name">by {course.instructor}</p>
              )}
              <div className="course-stats">
                {course.rating && (
                  <span><i className="fas fa-star"></i> {course.rating}</span>
                )}
                {course.students && (
                  <span><i className="fas fa-users"></i> {course.students.toLocaleString()} students</span>
                )}
                {course.duration && (
                  <span><i className="fas fa-clock"></i> {course.duration}</span>
                )}
              </div>
            </div>
            <div className="course-header-actions">
              {course.price && (
                <div className="course-price-large">{formatINR(course.price)}</div>
              )}
              <button className="btn btn-primary btn-large">
                <i className="fas fa-shopping-cart"></i> Enroll Now
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="section">
        <div className="container">
          <div className="course-layout">
            <div className="course-main">
              {course.description && (
                <div className="course-section card">
                  <h2 className="section-heading">About This Course</h2>
                  <p className="course-description-text">{course.description}</p>
                </div>
              )}

              <div className="course-section card">
                <h2 className="section-heading">Course Content</h2>
                <div className="progress-overview">
                  <div className="progress-info">
                    <span>{course.modules?.length || 0} Modules</span>
                    <span>{totalLessons} Lessons</span>
                    {course.duration && <span>{course.duration} Total</span>}
                  </div>
                  <div className="progress-bar">
                    <div className="progress-fill" style={{ width: `${progress}%` }}></div>
                  </div>
                  <div className="progress-text">{Math.round(progress)}% Complete</div>
                </div>

                <div className="modules-list">
                  {course.modules && course.modules.length > 0 ? (
                    course.modules.map((module, moduleIndex) => (
                      <div key={module.id} className="module-item">
                        <button
                          className="module-header"
                          onClick={() => setActiveModule(moduleIndex === activeModule ? -1 : moduleIndex)}
                        >
                          <div className="module-title-group">
                            <i className={`fas fa-chevron-${activeModule === moduleIndex ? 'down' : 'right'}`}></i>
                            <span className="module-number">Module {moduleIndex + 1}</span>
                            <h3 className="module-title">{module.title}</h3>
                          </div>
                          <span className="module-lessons-count">
                            {module.lessons?.length || 0} lessons
                          </span>
                        </button>
                        {activeModule === moduleIndex && module.lessons && (
                          <div className="lessons-list">
                            {module.lessons.map((lesson, lessonIndex) => {
                              const lessonId = lesson.id || (lessonIndex + (moduleIndex * 10));
                              const isCompleted = completedLessons.includes(lessonId);
                              const isSelected = selectedLesson?.id === lesson.id;
                              return (
                                <div 
                                  key={lesson.id} 
                                  className={`lesson-item ${isSelected ? 'selected' : ''}`}
                                >
                                  <div className="lesson-info">
                                    <button
                                      className={`lesson-checkbox ${isCompleted ? 'completed' : ''}`}
                                      onClick={() => toggleLessonComplete(lessonId)}
                                    >
                                      <i className={`fas fa-${isCompleted ? 'check-circle' : 'circle'}`}></i>
                                    </button>
                                    <div className="lesson-details">
                                      <h4 className="lesson-title">{lesson.title}</h4>
                                      {lesson.duration && (
                                        <span className="lesson-duration">{lesson.duration}</span>
                                      )}
                                    </div>
                                  </div>
                                  <button 
                                    className={`btn btn-outline btn-sm ${isSelected ? 'active' : ''}`}
                                    onClick={() => handleWatchLesson(lesson)}
                                  >
                                    <i className="fas fa-play"></i> {isSelected ? 'Watching' : 'Watch'}
                                  </button>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    ))
                  ) : (
                    <p>No modules available for this course.</p>
                  )}
                </div>
              </div>
            </div>

            <div className="course-sidebar">
              <div className="course-sidebar-card card">
                {selectedLesson ? (
                  <div className="video-player-container">
                    {(() => {
                      const embedUrl = getVideoEmbedUrl(selectedLesson.video_url);
                      console.log('Selected Lesson:', selectedLesson);
                      console.log('Video URL:', selectedLesson.video_url);
                      console.log('Embed URL:', embedUrl);
                      
                      if (embedUrl && (embedUrl.includes('youtube.com/embed/') || embedUrl.includes('player.vimeo.com/video/'))) {
                        return (
                          <iframe
                            key={selectedLesson.id}
                            src={embedUrl}
                            title={selectedLesson.title}
                            className="video-player"
                            frameBorder="0"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen
                          ></iframe>
                        );
                      } else if (selectedLesson.video_url && (selectedLesson.video_url.endsWith('.mp4') || selectedLesson.video_url.endsWith('.webm') || selectedLesson.video_url.endsWith('.ogg'))) {
                        return (
                          <video
                            key={selectedLesson.id}
                            src={selectedLesson.video_url}
                            controls
                            className="video-player"
                          >
                            Your browser does not support the video tag.
                          </video>
                        );
                      } else {
                        return (
                          <div className="video-player-placeholder">
                            <i className="fas fa-video"></i>
                            <p>No video available for this lesson</p>
                            {selectedLesson.video_url && (
                              <p style={{ fontSize: '0.75rem', marginTop: '0.5rem', opacity: 0.7 }}>
                                URL: {selectedLesson.video_url.substring(0, 50)}...
                              </p>
                            )}
                          </div>
                        );
                      }
                    })()}
                    <div className="video-player-info">
                      <h4>{selectedLesson.title}</h4>
                      {selectedLesson.duration && (
                        <span className="lesson-duration-badge">
                          <i className="fas fa-clock"></i> {selectedLesson.duration}
                        </span>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="video-player-placeholder">
                    <i className="fas fa-play-circle"></i>
                    <p>Select a lesson to watch</p>
                  </div>
                )}
                <div className="course-progress-card">
                  <h4>Your Progress</h4>
                  <div className="progress-circle">
                    <div className="progress-value">{Math.round(progress)}%</div>
                  </div>
                  <p className="progress-details">
                    {completedLessons.length} of {totalLessons} lessons completed
                  </p>
                </div>
                <div className="course-actions-sidebar">
                  <button className="btn btn-primary btn-block">
                    <i className="fas fa-certificate"></i> Get Certificate
                  </button>
                  <Link to={`/certificate/${id}`} className="btn btn-outline btn-block">
                    View Certificate
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CourseDetail;

