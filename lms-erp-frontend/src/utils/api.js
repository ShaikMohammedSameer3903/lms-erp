import axios from 'axios'
import { useAuth } from '../context/AuthContext.jsx'

// Create a base axios instance with default config
const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080',
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor to add auth token
export const configureApiClient = (token) => {
  if (token) {
    apiClient.defaults.headers.common['Authorization'] = `Bearer ${token}`
  } else {
    delete apiClient.defaults.headers.common['Authorization']
  }
}

// Response interceptor to handle common errors
apiClient.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const { response } = error
    
    // Handle network errors
    if (!response) {
      return Promise.reject({
        status: 'network_error',
        message: 'Network error. Please check your connection.',
      })
    }

    // Handle HTTP errors
    const { status, data } = response
    
    // Handle 401 Unauthorized
    if (status === 401) {
      // Clear auth state and redirect to login
      if (typeof window !== 'undefined') {
        window.location.href = '/login?session_expired=true'
      }
      return Promise.reject({
        status,
        message: 'Your session has expired. Please log in again.',
      })
    }

    // Handle 403 Forbidden
    if (status === 403) {
      return Promise.reject({
        status,
        message: data.message || 'You do not have permission to perform this action.',
      })
    }

    // Handle 404 Not Found
    if (status === 404) {
      return Promise.reject({
        status,
        message: 'The requested resource was not found.',
      })
    }

    // Handle 422 Validation Error
    if (status === 422) {
      return Promise.reject({
        status,
        message: 'Validation failed',
        errors: data.errors || {},
      })
    }

    // Handle 500 Server Error
    if (status >= 500) {
      return Promise.reject({
        status,
        message: data.message || 'An unexpected error occurred. Please try again later.',
      })
    }

    // For all other errors
    return Promise.reject({
      status,
      message: data.message || 'An error occurred',
      ...data,
    })
  }
)

// Custom hook for making API requests
export const useApi = () => {
  const { token } = useAuth()
  
  // Configure API client with current token
  configureApiClient(token)

  const get = async (url, config = {}) => {
    return apiClient.get(url, config)
  }

  const post = async (url, data = {}, config = {}) => {
    return apiClient.post(url, data, config)
  }

  const put = async (url, data = {}, config = {}) => {
    return apiClient.put(url, data, config)
  }

  const patch = async (url, data = {}, config = {}) => {
    return apiClient.patch(url, data, config)
  }

  const del = async (url, config = {}) => {
    return apiClient.delete(url, config)
  }

  return {
    get,
    post,
    put,
    patch,
    delete: del,
  }
}

// API endpoints
export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/api/auth/login',
    ME: '/api/auth/me',
    REFRESH: '/api/auth/refresh',
    LOGOUT: '/api/auth/logout',
  },
  USERS: {
    BASE: '/api/users',
    PROFILE: '/api/users/me',
    CHANGE_PASSWORD: '/api/users/change-password',
  },
  COURSES: {
    BASE: '/api/courses',
    ENROLL: (courseId) => `/api/courses/${courseId}/enroll`,
    UNENROLL: (courseId) => `/api/courses/${courseId}/unenroll`,
    MY_COURSES: '/api/courses/my',
  },
  ENROLLMENTS: {
    BASE: '/api/enrollments',
    BY_COURSE: (courseId) => `/api/courses/${courseId}/enrollments`,
  },
  ASSIGNMENTS: {
    BASE: '/api/assignments',
    BY_COURSE: (courseId) => `/api/courses/${courseId}/assignments`,
    SUBMISSIONS: (assignmentId) => `/api/assignments/${assignmentId}/submissions`,
    MY_SUBMISSIONS: '/api/assignments/submissions/me',
  },
  ATTENDANCE: {
    BASE: '/api/attendance',
    BY_COURSE: (courseId) => `/api/courses/${courseId}/attendance`,
    MARK: (courseId, date) => `/api/courses/${courseId}/attendance/${date}`,
    MY_ATTENDANCE: '/api/attendance/me',
  },
  TIMETABLE: {
    BASE: '/api/timetable',
    MY_TIMETABLE: '/api/timetable/me',
  },
  EXAMS: {
    BASE: '/api/exams',
    BY_COURSE: (courseId) => `/api/courses/${courseId}/exams`,
    QUESTIONS: (examId) => `/api/exams/${examId}/questions`,
    START: (examId) => `/api/exams/${examId}/start`,
    SUBMIT: (examId) => `/api/exams/${examId}/submit`,
    RESULTS: (examId) => `/api/exams/${examId}/results`,
    MY_RESULTS: '/api/exams/results/me',
  },
  NOTIFICATIONS: {
    BASE: '/api/notifications',
    UNREAD_COUNT: '/api/notifications/unread-count',
    MARK_AS_READ: (id) => `/api/notifications/${id}/read`,
    MARK_ALL_READ: '/api/notifications/mark-all-read',
  },
  DOCUMENTS: {
    BASE: '/api/documents',
    UPLOAD: '/api/documents/upload',
    DOWNLOAD: (id) => `/api/documents/${id}/download`,
  },
  FEES: {
    BASE: '/api/fees',
    MY_FEES: '/api/fees/my',
    PAYMENT_INTENT: '/api/fees/create-payment-intent',
    PAYMENT_HISTORY: '/api/fees/payment-history',
  },
}

export default apiClient
