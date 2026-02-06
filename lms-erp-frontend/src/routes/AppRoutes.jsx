import { Route, Routes, Navigate } from 'react-router-dom'
import ProtectedRoute from './ProtectedRoute.jsx'
import LoginPage from '../pages/LoginPage.jsx'
import DashboardPage from '../pages/DashboardPage.jsx'
import CoursesPage from '../pages/CoursesPage.jsx'
import MyCoursesPage from '../pages/MyCoursesPage.jsx'
import AttendancePage from '../pages/AttendancePage.jsx'
import AssignmentsPage from '../pages/AssignmentsPage.jsx'
import FeesPage from '../pages/FeesPage.jsx'
import PaymentsPage from '../pages/PaymentsPage.jsx'
import FinanceDashboardPage from '../pages/FinanceDashboardPage.jsx'
import TimetablePage from '../pages/TimetablePage.jsx'
import NotificationsPage from '../pages/NotificationsPage.jsx'
import DocumentsPage from '../pages/DocumentsPage.jsx'
import LibraryPage from '../pages/LibraryPage.jsx'
import ExamsPage from '../pages/ExamsPage.jsx'
import TakeExamPage from '../pages/TakeExamPage.jsx'
import ExamResultPage from '../pages/ExamResultPage.jsx'
import AdminPage from '../pages/AdminPage.jsx'
import LandingPage from '../pages/LandingPage.jsx'
import ProfilePage from '../pages/ProfilePage.jsx'

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />

      <Route element={<ProtectedRoute />}>
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/courses" element={<CoursesPage />} />
        <Route path="/my-courses" element={<MyCoursesPage />} />
        <Route path="/attendance" element={<AttendancePage />} />
        <Route path="/assignments" element={<AssignmentsPage />} />
        <Route path="/fees" element={<FeesPage />} />
        <Route path="/payments" element={<PaymentsPage />} />
        <Route path="/finance" element={
          <ProtectedRoute roles={["FINANCE", "ADMIN", "SUPER_ADMIN"]}>
            <FinanceDashboardPage />
          </ProtectedRoute>
        } />
        <Route path="/timetable" element={<TimetablePage />} />
        <Route path="/notifications" element={<NotificationsPage />} />
        <Route path="/exams" element={<ExamsPage />} />
        <Route path="/exams/:examId/take" element={<TakeExamPage />} />
        <Route path="/exams/:examId/result/:attemptId" element={<ExamResultPage />} />
        <Route path="/documents" element={<DocumentsPage />} />
        <Route path="/library" element={<LibraryPage />} />
        <Route path="/admin" element={
          <ProtectedRoute roles={['ADMIN','SUPER_ADMIN']}>
            <AdminPage />
          </ProtectedRoute>
        } />
      </Route>

      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  )
}
