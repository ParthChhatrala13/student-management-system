import axios from 'axios';

// Backend is running on port 8000 by default in FastAPI
const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';

const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request Interceptor to add the Bearer token
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor to handle 401 Unauthorized globally
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Could automatically refresh token here by calling /auth/refreshitoken
      // For now, we'll clear the token to force re-login
      if (!error.config.url.includes('/auth/login') && !error.config.url.includes('/auth/refreshitoken')) {
         localStorage.removeItem('access_token');
         localStorage.removeItem('user_role');
         window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);


// ---------------- AUTHENTICATION API ----------------
export const apiAuth = {
  login: async (email, password) => {
    const response = await apiClient.post('/auth/login', { email, password });
    return response.data;
  },
  register: async (userData) => {
    const response = await apiClient.post('/auth/register', userData);
    return response.data;
  },
  verifyOtp: async (email, otp) => {
    const response = await apiClient.post('/auth/verify-otp', { email, otp });
    return response.data;
  },
  resendOtp: async (email) => {
    const response = await apiClient.post('/auth/resend-otp', { email });
    return response.data;
  },
  logout: async (refresh_token) => {
    const response = await apiClient.post(`/auth/logout?refresh_token=${refresh_token}`);
    return response.data;
  },
  forgotPassword: async (email) => {
    const response = await apiClient.post(`/auth/forgot-password?email=${email}`);
    return response.data;
  },
  verifyResetOtp: async (email, otp) => {
    const response = await apiClient.post('/auth/verify-reset-OTP', { email, otp });
    return response.data;
  },
  resetPassword: async (token, new_password) => {
     const response = await apiClient.post(`/auth/reset-password?token=${token}&new_password=${new_password}`);
     return response.data;
  }
};

// ---------------- STUDENT API ----------------
export const studentAPI = {
  getAll: async () => {
    const response = await apiClient.get('/Student/studentAll');
    return response.data;
  },

  me: async () => {
    const response = await apiClient.get('/Student/me');
    return response.data;
  },
  
  getById: async (id) => {
    const response = await apiClient.get(`/Student/Find-student/${id}`);
    return response.data;
  },
  
  // Registration automatically creates student.
  // We only update via admin
  updateAdmin: async (id, studentData) => {
    const response = await apiClient.put(`/Student/Update-student-admin/${id}`, studentData);
    return response.data;
  },

  updatePhone: async (id, phoneData) => {
    const response = await apiClient.put(`/Student/Update-student/${id}`, phoneData);
    return response.data;
  }
};

// ---------------- COURSE API ----------------
export const courseAPI = {
  getAll: async () => {
    const response = await apiClient.get('/Course/All');
    return response.data;
  },
  getById: async (id) => {
     const response = await apiClient.get(`/Course/Find-course/${id}`);
     return response.data;
  },
  create: async (courseData) => {
    const response = await apiClient.post('/Course/Create', courseData);
    return response.data;
  },
  update: async (id, courseData) => {
    const response = await apiClient.put(`/Course/Update-Course-admin/${id}`, courseData);
    return response.data;
  },
  delete: async (id) => {
     const response = await apiClient.delete(`/Course/Delete/${id}`);
     return response.data;
  }
};

// ---------------- ENROLLMENT API ----------------
export const enrollmentAPI = {
  getAll: async () => {
     const response = await apiClient.get('/Enrollment/All');
     return response.data;
  },
  create: async (enrollmentData) => {
     const response = await apiClient.post('/Enrollment/Create', enrollmentData);
     return response.data;
  },
  getStudentCourses: async (studentId) => {
     const response = await apiClient.get(`/Enrollment/GEt-Student-Course/${studentId}`);
     return response.data;
  },
  getCourseStudents: async (courseId) => {
     const response = await apiClient.get(`/Enrollment/GEt-Course-Student/${courseId}`);
     return response.data;
  },
  delete: async (id) => {
     const response = await apiClient.delete(`/Enrollment/Delete/${id}`);
     return response.data;
  }
};

// ---------------- GRADES API ----------------
export const gradeAPI = {
  getAll: async () => {
     const response = await apiClient.get('/grades/All');
     return response.data;
  },
  create: async (gradeData) => {
     const response = await apiClient.post('/grades/Create', gradeData);
     return response.data;
  },
  getGradesForStudent: async (studentId) => {
     const response = await apiClient.get(`/grades/students/${studentId}/grades`);
     return response.data;
  },
  getGpaSummary: async (studentId) => {
     const response = await apiClient.get(`/grades/students/${studentId}/grades/summary`);
     return response.data;
  },
  update: async (id, data) => {
     const response = await apiClient.put(`/grades/Update-Grade/${id}`, data);
     return response.data;
  },
  delete: async (id) => {
     const response = await apiClient.delete(`/grades/Delete-Grade/${id}`);
     return response.data;
  }
}

export default apiClient;
