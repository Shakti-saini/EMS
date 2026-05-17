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

const ProtectedRoute = ({ children, roles }) => {
  const { token, user } = useAuthStore();
  if (!token) return <Navigate to="/login" replace />;
  if (roles && user && !roles.includes(user.role)) return <Navigate to="/dashboard" replace />;
  return children;
};

function App() {
  const { token, fetchMe } = useAuthStore();
  useEffect(() => { if (token) fetchMe(); }, [token]);

  return (
    <BrowserRouter>
      <Toaster position="top-right" toastOptions={{ duration: 3000 }} />
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="employees" element={<ProtectedRoute roles={['admin','hr']}><EmployeeList /></ProtectedRoute>} />
          <Route path="employees/new" element={<ProtectedRoute roles={['admin','hr']}><EmployeeForm /></ProtectedRoute>} />
          <Route path="employees/:id/edit" element={<ProtectedRoute roles={['admin','hr']}><EmployeeForm /></ProtectedRoute>} />
          <Route path="employees/:id" element={<EmployeeProfile />} />
          <Route path="departments" element={<ProtectedRoute roles={['admin','hr']}><DepartmentList /></ProtectedRoute>} />
          <Route path="attendance" element={<AttendancePage />} />
          <Route path="leaves" element={<LeavePage />} />
          <Route path="payroll" element={<PayrollPage />} />
          <Route path="tasks" element={<TaskPage />} />
          <Route path="performance" element={<PerformancePage />} />
          <Route path="notices" element={<NoticePage />} />
          <Route path="documents" element={<DocumentPage />} />
          <Route path="holidays" element={<HolidayPage />} />
          <Route path="settings" element={<ProtectedRoute roles={['admin']}><SettingsPage /></ProtectedRoute>} />
          <Route path="chat" element={<ChatPage />} />
          <Route path="profile" element={<MyProfile />} />
        </Route>
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
