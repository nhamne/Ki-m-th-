import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { useEffect, useState } from 'react';
import { fetchCurrentUser } from '../store/slices/authSlice';

// Layouts
import MainLayout from '../components/layout/MainLayout';
import AuthLayout from '../components/layout/AuthLayout';
import AdminLayout from '../components/layout/AdminLayout';

// Auth Pages
import LoginPage from '../pages/auth/LoginPage';
import RegisterPage from '../pages/auth/RegisterPage';
import ForgotPasswordPage from '../pages/auth/ForgotPasswordPage';

// Student Pages
import StudentDashboard from '../pages/student/StudentDashboard';
import ExamListPage from '../pages/student/ExamListPage';
import ExamTakePage from '../pages/student/ExamTakePage';
import ResultsPage from '../pages/student/ResultsPage';
import ResultDetailPage from '../pages/student/ResultDetailPage';

// Teacher Pages
import TeacherDashboard from '../pages/teacher/TeacherDashboard';
import ManageExams from '../pages/teacher/ManageExams';
import CreateExamPage from '../pages/teacher/CreateExamPage';
import EditExamPage from '../pages/teacher/EditExamPage';
import CreateExamManualPage from '../pages/teacher/CreateExamManualPage';
import CreateExamFromBankPage from '../pages/teacher/CreateExamFromBankPage';
import QuestionBankPage from '../pages/teacher/QuestionBankPage';
import ExamResultsPage from '../pages/teacher/ExamResultsPage';
import GradingPage from '../pages/teacher/GradingPage';
import ReportPage from '../pages/teacher/ReportPage';
import MonitorSessionPage from '../pages/teacher/MonitorSessionPage';

// Admin Pages
import AdminDashboard from '../pages/admin/AdminDashboard';
import UserManagementPage from '../pages/admin/UserManagementPage';
import SubjectManagementPage from '../pages/admin/SubjectManagementPage';

// Guards
const PrivateRoute = ({ children, roles }) => {
  const { isAuthenticated, user } = useSelector((s) => s.auth);
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (roles && user && !roles.includes(user.role)) return <Navigate to="/unauthorized" replace />;
  return children;
};

const PublicRoute = ({ children }) => {
  const { isAuthenticated } = useSelector((s) => s.auth);
  return isAuthenticated ? <Navigate to="/dashboard" replace /> : children;
};

const AppRouter = () => {
  const dispatch = useDispatch();
  const { user, token, isAuthenticated } = useSelector((s) => s.auth);
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    if (token && !user) {
      dispatch(fetchCurrentUser()).then(() => {
        setIsInitialized(true);
      }).catch(() => {
        setIsInitialized(true);
      });
    } else {
      setIsInitialized(true);
    }
  }, [token, user, dispatch]);

  const getDashboard = () => {
    if (!user) return '/login';
    if (user.role === 'admin') return '/admin/dashboard';
    if (user.role === 'teacher') return '/teacher/dashboard';
    return '/student/dashboard';
  };

  if (!isInitialized) {
    return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ width: 40, height: 40, border: '4px solid #f3f4f6', borderTop: '4px solid #6366f1', borderRadius: '50%', animation: 'spin 1s linear infinite', margin: '0 auto' }} />
        <p style={{ marginTop: 16, color: '#6366f1' }}>Đang tải...</p>
      </div>
      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>;
  }

  return (
    <BrowserRouter>
      <Routes>
        {/* Redirect root */}
        <Route path="/" element={<Navigate to={getDashboard()} replace />} />
        <Route path="/dashboard" element={<Navigate to={getDashboard()} replace />} />

        {/* Auth Routes */}
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
          <Route path="/register" element={<PublicRoute><RegisterPage /></PublicRoute>} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        </Route>

        {/* Student Routes */}
        <Route element={<PrivateRoute roles={['student']}><MainLayout /></PrivateRoute>}>
          <Route path="/student/dashboard" element={<StudentDashboard />} />
          <Route path="/student/exams" element={<ExamListPage />} />
          <Route path="/student/exams/:id/take" element={<ExamTakePage />} />
          <Route path="/student/results" element={<ResultsPage />} />
          <Route path="/student/results/:id" element={<ResultDetailPage />} />
        </Route>

        {/* Teacher Routes */}
        <Route element={<PrivateRoute roles={['teacher', 'admin']}><MainLayout /></PrivateRoute>}>
          <Route path="/teacher/dashboard" element={<TeacherDashboard />} />
          <Route path="/teacher/exams" element={<ManageExams />} />
          <Route path="/teacher/exams/sessions/:id/monitor" element={<MonitorSessionPage />} />
          <Route path="/teacher/exams/create" element={<CreateExamPage />} />
          <Route path="/teacher/exams/edit/:id" element={<EditExamPage />} />
          <Route path="/teacher/exams/create-manual" element={<CreateExamManualPage />} />
          <Route path="/teacher/exams/create-bank" element={<CreateExamFromBankPage />} />
          <Route path="/teacher/exams/:id/results" element={<ExamResultsPage />} />
          <Route path="/teacher/questions" element={<QuestionBankPage />} />
          <Route path="/teacher/grading" element={<GradingPage />} />
          <Route path="/teacher/reports" element={<ReportPage />} />
        </Route>

        {/* Admin Routes */}
        <Route element={<PrivateRoute roles={['admin']}><AdminLayout /></PrivateRoute>}>
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/admin/users" element={<UserManagementPage />} />
          <Route path="/admin/subjects" element={<SubjectManagementPage />} />
        </Route>

        {/* 404 */}
        <Route path="/unauthorized" element={<div>403 - Not Authorized</div>} />
        <Route path="*" element={<div>404 - Page Not Found</div>} />
      </Routes>
    </BrowserRouter>
  );
};

export default AppRouter;
