import { useState, useEffect, useCallback } from 'react'
import { useApi } from '../utils/api'
import { API_ENDPOINTS } from '../utils/api'
import { useToast } from '../components/ui/Toast'

export const useCourses = () => {
  const { get, post, put, del } = useApi()
  const { error: showError } = useToast()
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 10,
    total: 0,
    totalPages: 1,
  })

  // Fetch all courses
  const fetchCourses = useCallback(async (params = {}) => {
    try {
      setLoading(true)
      setError(null)
      
      const queryParams = new URLSearchParams({
        page: params.page || pagination.page,
        pageSize: params.pageSize || pagination.pageSize,
        ...(params.search && { search: params.search }),
        ...(params.status && { status: params.status }),
      })

      const response = await get(`${API_ENDPOINTS.COURSES.BASE}?${queryParams}`)
      
      setCourses(response.data)
      setPagination({
        page: response.meta.currentPage,
        pageSize: response.meta.itemsPerPage,
        total: response.meta.totalItems,
        totalPages: response.meta.totalPages,
      })
      
      return response
    } catch (err) {
      console.error('Failed to fetch courses:', err)
      setError(err.message || 'Failed to load courses')
      showError(err.message || 'Failed to load courses')
      throw err
    } finally {
      setLoading(false)
    }
  }, [get, pagination.page, pagination.pageSize, showError])

  // Fetch a single course by ID
  const fetchCourseById = useCallback(async (id) => {
    try {
      setLoading(true)
      setError(null)
      
      const response = await get(`${API_ENDPOINTS.COURSES.BASE}/${id}`)
      return response
    } catch (err) {
      console.error(`Failed to fetch course ${id}:`, err)
      setError(err.message || `Failed to load course ${id}`)
      showError(err.message || `Failed to load course`)
      throw err
    } finally {
      setLoading(false)
    }
  }, [get, showError])

  // Create a new course
  const createCourse = useCallback(async (courseData) => {
    try {
      setLoading(true)
      setError(null)
      
      const response = await post(API_ENDPOINTS.COURSES.BASE, courseData)
      return response
    } catch (err) {
      console.error('Failed to create course:', err)
      setError(err.message || 'Failed to create course')
      showError(err.message || 'Failed to create course')
      throw err
    } finally {
      setLoading(false)
    }
  }, [post, showError])

  // Update an existing course
  const updateCourse = useCallback(async (id, courseData) => {
    try {
      setLoading(true)
      setError(null)
      
      const response = await put(`${API_ENDPOINTS.COURSES.BASE}/${id}`, courseData)
      return response
    } catch (err) {
      console.error(`Failed to update course ${id}:`, err)
      setError(err.message || `Failed to update course`)
      showError(err.message || 'Failed to update course')
      throw err
    } finally {
      setLoading(false)
    }
  }, [put, showError])

  // Delete a course
  const deleteCourse = useCallback(async (id) => {
    try {
      setLoading(true)
      setError(null)
      
      await del(`${API_ENDPOINTS.COURSES.BASE}/${id}`)
      return true
    } catch (err) {
      console.error(`Failed to delete course ${id}:`, err)
      setError(err.message || `Failed to delete course`)
      showError(err.message || 'Failed to delete course')
      throw err
    } finally {
      setLoading(false)
    }
  }, [del, showError])

  // Enroll in a course
  const enrollInCourse = useCallback(async (courseId) => {
    try {
      setLoading(true)
      setError(null)
      
      const response = await post(API_ENDPOINTS.COURSES.ENROLL(courseId))
      return response
    } catch (err) {
      console.error(`Failed to enroll in course ${courseId}:`, err)
      setError(err.message || 'Failed to enroll in course')
      showError(err.message || 'Failed to enroll in course')
      throw err
    } finally {
      setLoading(false)
    }
  }, [post, showError])

  // Unenroll from a course
  const unenrollFromCourse = useCallback(async (courseId) => {
    try {
      setLoading(true)
      setError(null)
      
      const response = await del(API_ENDPOINTS.COURSES.UNENROLL(courseId))
      return response
    } catch (err) {
      console.error(`Failed to unenroll from course ${courseId}:`, err)
      setError(err.message || 'Failed to unenroll from course')
      showError(err.message || 'Failed to unenroll from course')
      throw err
    } finally {
      setLoading(false)
    }
  }, [del, showError])

  // Fetch enrolled courses for current user
  const fetchMyCourses = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      
      const response = await get(API_ENDPOINTS.COURSES.MY_COURSES)
      setCourses(response.data || [])
      return response
    } catch (err) {
      console.error('Failed to fetch enrolled courses:', err)
      setError(err.message || 'Failed to load your courses')
      showError(err.message || 'Failed to load your courses')
      throw err
    } finally {
      setLoading(false)
    }
  }, [get, showError])

  // Handle pagination change
  const handlePageChange = useCallback((newPage) => {
    setPagination(prev => ({
      ...prev,
      page: newPage,
    }))
    fetchCourses({ page: newPage })
  }, [fetchCourses])

  // Handle page size change
  const handlePageSizeChange = useCallback((newPageSize) => {
    setPagination(prev => ({
      ...prev,
      pageSize: newPageSize,
      page: 1, // Reset to first page when page size changes
    }))
    fetchCourses({ page: 1, pageSize: newPageSize })
  }, [fetchCourses])

  return {
    courses,
    loading,
    error,
    pagination,
    fetchCourses,
    fetchCourseById,
    createCourse,
    updateCourse,
    deleteCourse,
    enrollInCourse,
    unenrollFromCourse,
    fetchMyCourses,
    handlePageChange,
    handlePageSizeChange,
  }
}

// Hook for course enrollment management (for faculty/admin)
export const useCourseEnrollments = (courseId) => {
  const { get, post, del } = useApi()
  const { error: showError } = useToast()
  const [enrollments, setEnrollments] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  // Fetch enrollments for a course
  const fetchEnrollments = useCallback(async () => {
    if (!courseId) return
    
    try {
      setLoading(true)
      setError(null)
      
      const response = await get(API_ENDPOINTS.ENROLLMENTS.BY_COURSE(courseId))
      setEnrollments(response.data || [])
      return response
    } catch (err) {
      console.error(`Failed to fetch enrollments for course ${courseId}:`, err)
      setError(err.message || 'Failed to load enrollments')
      showError(err.message || 'Failed to load enrollments')
      throw err
    } finally {
      setLoading(false)
    }
  }, [courseId, get, showError])

  // Enroll a student in a course
  const enrollStudent = useCallback(async (studentId) => {
    if (!courseId || !studentId) return
    
    try {
      setLoading(true)
      setError(null)
      
      const response = await post(API_ENDPOINTS.ENROLLMENTS.BASE, {
        courseId,
        studentId,
      })
      
      // Refresh enrollments after successful enrollment
      await fetchEnrollments()
      
      return response
    } catch (err) {
      console.error(`Failed to enroll student ${studentId} in course ${courseId}:`, err)
      setError(err.message || 'Failed to enroll student')
      showError(err.message || 'Failed to enroll student')
      throw err
    } finally {
      setLoading(false)
    }
  }, [courseId, post, fetchEnrollments, showError])

  // Unenroll a student from a course
  const unenrollStudent = useCallback(async (enrollmentId) => {
    if (!enrollmentId) return
    
    try {
      setLoading(true)
      setError(null)
      
      await del(`${API_ENDPOINTS.ENROLLMENTS.BASE}/${enrollmentId}`)
      
      // Refresh enrollments after successful unenrollment
      await fetchEnrollments()
      
      return true
    } catch (err) {
      console.error(`Failed to unenroll student from enrollment ${enrollmentId}:`, err)
      setError(err.message || 'Failed to unenroll student')
      showError(err.message || 'Failed to unenroll student')
      throw err
    } finally {
      setLoading(false)
    }
  }, [del, fetchEnrollments, showError])

  return {
    enrollments,
    loading,
    error,
    fetchEnrollments,
    enrollStudent,
    unenrollStudent,
  }
}
