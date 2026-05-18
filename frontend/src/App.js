import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import useAuthStore from './store/authStore';

import Layout from './components/layout/Layout';
import Login from './pages/auth/Login';
import ForgotPassword from './pages/auth/ForgotPassword';
import Dashboard from './pages/dashboard/Dashboard';
import EmployeeList from './pages/employees/EmployeeList';
import EmployeeForm from './pages/employees/EmployeeForm';
import EmployeeProfile from './pages/employees/EmployeeProfile';
import DepartmentList from './pages/departments/DepartmentList';
import AttendancePage from './pages/attendance/AttendancePage';
import LeavePage from './pages/leaves/LeavePage';
import PayrollPage from './pages/payroll/PayrollPage';
import TaskPage from './pages/tasks/TaskPage';
import PerformancePage from './pages/performance/PerformancePage';
import NoticePage from './pages/notices/NoticePage';
import DocumentPage from './pages/documents/DocumentPage';
import HolidayPage from './pages/holidays/HolidayPage';
import SettingsPage from './pages/settings/SettingsPage';
import ChatPage from './pages/chat/ChatPage';
import MyProfile from './pages/employees/MyProfile';
import LandingPage from './pages/landingPage/LandingPage';

const ProtectedRoute = ({ children, roles }) => {
  const { token, user } = useAuthStore();

  if (!token) return <Navigate to="/login" replace />;

  if (roles && user && !roles.includes(user.role)) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

function App() {
  const { token, fetchMe } = useAuthStore();

  useEffect(() => {
    if (token) fetchMe();
  }, [token, fetchMe]);

  return (
    <BrowserRouter>
      <Toaster position="top-right" toastOptions={{ duration: 3000 }} />

      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />

        {/* Protected Routes */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Dashboard />} />
        </Route>

        <Route
          path="/employees"
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
          <Route index element={<ProtectedRoute roles={['admin','hr']}><EmployeeList /></ProtectedRoute>} />
          <Route path="new" element={<ProtectedRoute roles={['admin','hr']}><EmployeeForm /></ProtectedRoute>} />
          <Route path=":id/edit" element={<ProtectedRoute roles={['admin','hr']}><EmployeeForm /></ProtectedRoute>} />
          <Route path=":id" element={<EmployeeProfile />} />
        </Route>

        <Route path="/departments" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
          <Route index element={<ProtectedRoute roles={['admin','hr']}><DepartmentList /></ProtectedRoute>} />
        </Route>

        <Route path="/attendance" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
          <Route index element={<AttendancePage />} />
        </Route>

        <Route path="/leaves" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
          <Route index element={<LeavePage />} />
        </Route>

        <Route path="/payroll" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
          <Route index element={<PayrollPage />} />
        </Route>

        <Route path="/tasks" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
          <Route index element={<TaskPage />} />
        </Route>

        <Route path="/performance" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
          <Route index element={<PerformancePage />} />
        </Route>

        <Route path="/notices" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
          <Route index element={<NoticePage />} />
        </Route>

        <Route path="/documents" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
          <Route index element={<DocumentPage />} />
        </Route>

        <Route path="/holidays" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
          <Route index element={<HolidayPage />} />
        </Route>

        <Route path="/chat" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
          <Route index element={<ChatPage />} />
        </Route>

        <Route path="/profile" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
          <Route index element={<MyProfile />} />
        </Route>

        <Route path="/settings" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
          <Route index element={<ProtectedRoute roles={['admin']}><SettingsPage /></ProtectedRoute>} />
        </Route>

        {/* Catch all */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;