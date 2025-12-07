// API base URL - use environment variable or default to localhost
const API_BASE_URL = process.env.REACT_APP_API_URL || 
  (process.env.NODE_ENV === 'production' ? '/api' : 'http://localhost:5000/api');

// Helper function for API calls
async function apiCall(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`;
  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  };

  if (config.body && typeof config.body === 'object') {
    config.body = JSON.stringify(config.body);
  }

  try {
    console.log('API Call:', url, options.method || 'GET');
    const response = await fetch(url, config);
    
    // Check if response is ok before parsing JSON
    if (!response.ok) {
      const errorText = await response.text();
      let errorData;
      try {
        errorData = JSON.parse(errorText);
      } catch {
        errorData = { error: errorText || `HTTP ${response.status}: ${response.statusText}` };
      }
      console.error('API Error Response:', errorData);
      throw new Error(errorData.error || `HTTP ${response.status}: ${response.statusText}`);
    }
    
    const data = await response.json();
    console.log('API Response:', data);
    return data;
  } catch (error) {
    console.error('API Call Error:', {
      url,
      method: options.method || 'GET',
      error: error.message,
      stack: error.stack
    });
    throw error;
  }
}

// Auth API
export const authAPI = {
  // Job Seeker Registration
  registerJobSeeker: (data) => 
    apiCall('/auth/jobseeker/register', {
      method: 'POST',
      body: data,
    }),

  // Job Seeker Login
  loginJobSeeker: (data) =>
    apiCall('/auth/jobseeker/login', {
      method: 'POST',
      body: data,
    }),

  // Employer Registration
  registerEmployer: (data) =>
    apiCall('/auth/employer/register', {
      method: 'POST',
      body: data,
    }),

  // Employer Login
  loginEmployer: (data) =>
    apiCall('/auth/employer/login', {
      method: 'POST',
      body: data,
    }),

  // Change Password - Job Seeker
  changePasswordJobSeeker: (data) =>
    apiCall('/auth/jobseeker/change-password', {
      method: 'POST',
      body: data,
    }),

  // Change Password - Employer
  changePasswordEmployer: (data) =>
    apiCall('/auth/employer/change-password', {
      method: 'POST',
      body: data,
    }),

  // Forgot Password - Job Seeker
  forgotPasswordJobSeeker: (data) =>
    apiCall('/auth/jobseeker/forgot-password', {
      method: 'POST',
      body: data,
    }),

  // Reset Password - Job Seeker
  resetPasswordJobSeeker: (data) =>
    apiCall('/auth/jobseeker/reset-password', {
      method: 'POST',
      body: data,
    }),

  // Forgot Password - Employer
  forgotPasswordEmployer: (data) =>
    apiCall('/auth/employer/forgot-password', {
      method: 'POST',
      body: data,
    }),

  // Reset Password - Employer
  resetPasswordEmployer: (data) =>
    apiCall('/auth/employer/reset-password', {
      method: 'POST',
      body: data,
    }),

  // Google Sign-In - Job Seeker
  googleSignInJobSeeker: (idToken) =>
    apiCall('/auth/google/jobseeker/google', {
      method: 'POST',
      body: { idToken },
    }),

  // Google Sign-In - Employer
  googleSignInEmployer: (idToken) =>
    apiCall('/auth/google/employer/google', {
      method: 'POST',
      body: { idToken },
    }),
};

// Jobs API
export const jobsAPI = {
  getAll: (filters = {}) => {
    const params = new URLSearchParams(filters);
    return apiCall(`/jobs?${params.toString()}`);
  },
  getById: (id) => apiCall(`/jobs/${id}`),
  create: (data) =>
    apiCall('/jobs', {
      method: 'POST',
      body: data,
    }),
  update: (id, data) =>
    apiCall(`/jobs/${id}`, {
      method: 'PUT',
      body: data,
    }),
  delete: (id) =>
    apiCall(`/jobs/${id}`, {
      method: 'DELETE',
    }),
  apply: (jobId, data) =>
    apiCall(`/jobs/${jobId}/apply`, {
      method: 'POST',
      body: data,
    }),
  save: (jobId, data) =>
    apiCall(`/jobs/${jobId}/save`, {
      method: 'POST',
      body: data,
    }),
};

// Users API
export const usersAPI = {
  getProfile: (id) => apiCall(`/users/${id}/profile`),
  updateProfile: (id, data) =>
    apiCall(`/users/${id}/profile`, {
      method: 'PUT',
      body: data,
    }),
  getApplications: (id) => apiCall(`/users/${id}/applications`),
  getSavedJobs: (id) => apiCall(`/users/${id}/saved-jobs`),
};

// Courses API
export const coursesAPI = {
  getAll: (filters = {}) => {
    const params = new URLSearchParams(filters);
    return apiCall(`/courses?${params.toString()}`);
  },
  getById: (id) => {
    if (!id) {
      throw new Error('Course ID is required');
    }
    return apiCall(`/courses/${id}`);
  },
  enroll: (id, data) =>
    apiCall(`/courses/${id}/enroll`, {
      method: 'POST',
      body: data,
    }),
  getEnrollments: (userId) => apiCall(`/courses/user/${userId}/enrollments`),
  completeLesson: (courseId, lessonId, data) =>
    apiCall(`/courses/${courseId}/lessons/${lessonId}/complete`, {
      method: 'POST',
      body: data,
    }),
};

// Employers API
export const employersAPI = {
  getProfile: (id) => apiCall(`/employers/${id}/profile`),
  updateProfile: (id, data) =>
    apiCall(`/employers/${id}/profile`, {
      method: 'PUT',
      body: data,
    }),
  getJobs: (id) => apiCall(`/employers/${id}/jobs`),
  getApplications: (id, jobId) =>
    apiCall(`/employers/${id}/jobs/${jobId}/applications`),
};

// Resume API
export const resumeAPI = {
  // Parse resume and extract data
  parseResume: async (userId, file) => {
    const API_BASE_URL = process.env.REACT_APP_API_URL || 
      (process.env.NODE_ENV === 'production' ? '/api' : 'http://localhost:5000/api');
    
    const formData = new FormData();
    formData.append('resume', file);

    const response = await fetch(`${API_BASE_URL}/resume/${userId}/parse`, {
      method: 'POST',
      body: formData,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Failed to parse resume');
    }

    return data;
  },

  // Upload resume without parsing
  uploadResume: async (userId, file) => {
    const API_BASE_URL = process.env.REACT_APP_API_URL || 
      (process.env.NODE_ENV === 'production' ? '/api' : 'http://localhost:5000/api');
    
    const formData = new FormData();
    formData.append('resume', file);

    const response = await fetch(`${API_BASE_URL}/resume/${userId}/upload`, {
      method: 'POST',
      body: formData,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Failed to upload resume');
    }

    return data;
  },

  // Get resume URL
  getResume: (userId) => apiCall(`/resume/${userId}`),

  // Delete resume
  deleteResume: (userId) =>
    apiCall(`/resume/${userId}`, {
      method: 'DELETE',
    }),
};

// Admin Courses API
export const adminCoursesAPI = {
  // Get all courses with stats
  getAll: () => apiCall('/admin/courses'),
  
  // Create course
  create: (data) =>
    apiCall('/admin/courses', {
      method: 'POST',
      body: data,
    }),
  
  // Update course
  update: (id, data) =>
    apiCall(`/admin/courses/${id}`, {
      method: 'PUT',
      body: data,
    }),
  
  // Delete course
  delete: (id) =>
    apiCall(`/admin/courses/${id}`, {
      method: 'DELETE',
    }),
  
  // Module management
  getModules: (courseId) => apiCall(`/admin/courses/${courseId}/modules`),
  createModule: (courseId, data) =>
    apiCall(`/admin/courses/${courseId}/modules`, {
      method: 'POST',
      body: data,
    }),
  updateModule: (courseId, moduleId, data) =>
    apiCall(`/admin/courses/${courseId}/modules/${moduleId}`, {
      method: 'PUT',
      body: data,
    }),
  deleteModule: (courseId, moduleId) =>
    apiCall(`/admin/courses/${courseId}/modules/${moduleId}`, {
      method: 'DELETE',
    }),
  
  // Lesson management
  getLessons: (courseId, moduleId) => apiCall(`/admin/courses/${courseId}/modules/${moduleId}/lessons`),
  createLesson: (courseId, moduleId, data) =>
    apiCall(`/admin/courses/${courseId}/modules/${moduleId}/lessons`, {
      method: 'POST',
      body: data,
    }),
  updateLesson: (courseId, moduleId, lessonId, data) =>
    apiCall(`/admin/courses/${courseId}/modules/${moduleId}/lessons/${lessonId}`, {
      method: 'PUT',
      body: data,
    }),
  deleteLesson: (courseId, moduleId, lessonId) =>
    apiCall(`/admin/courses/${courseId}/modules/${moduleId}/lessons/${lessonId}`, {
      method: 'DELETE',
    }),
};

export default apiCall;

