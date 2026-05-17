import axios from 'axios';

const API = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
  withCredentials: true,
});

API.interceptors.request.use((config) => {
  const token = localStorage.getItem('ems_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

API.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('ems_token');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export default API;

// Auth
export const authAPI = {
  login: (data) => API.post('/auth/login', data),
  register: (data) => API.post('/auth/register', data),
  getMe: () => API.get('/auth/me'),
  changePassword: (data) => API.put('/auth/change-password', data),
  forgotPassword: (data) => API.post('/auth/forgot-password', data),
  resetPassword: (token, data) => API.put(`/auth/reset-password/${token}`, data),
  getUsers: () => API.get('/auth/users'),
  updateUser: (id, data) => API.put(`/auth/users/${id}`, data),
};

export const employeeAPI = {
  getAll: (params) => API.get('/employees', { params }),
  getOne: (id) => API.get(`/employees/${id}`),
  create: (data) => API.post('/employees', data),
  update: (id, data) => API.put(`/employees/${id}`, data),
  delete: (id) => API.delete(`/employees/${id}`),
  uploadPhoto: (id, data) => API.put(`/employees/${id}/photo`, data),
  getMyProfile: () => API.get('/employees/profile/me'),
};

export const departmentAPI = {
  getAll: () => API.get('/departments'),
  getOne: (id) => API.get(`/departments/${id}`),
  create: (data) => API.post('/departments', data),
  update: (id, data) => API.put(`/departments/${id}`, data),
  delete: (id) => API.delete(`/departments/${id}`),
};

export const attendanceAPI = {
  checkIn: (data) => API.post('/attendance/checkin', data),
  checkOut: (data) => API.post('/attendance/checkout', data),
  getAll: (params) => API.get('/attendance', { params }),
  getToday: () => API.get('/attendance/today'),
  getMonthlyReport: (params) => API.get('/attendance/report/monthly', { params }),
};

export const leaveAPI = {
  apply: (data) => API.post('/leaves', data),
  getAll: (params) => API.get('/leaves', { params }),
  updateStatus: (id, data) => API.put(`/leaves/${id}/status`, data),
  getBalance: () => API.get('/leaves/balance'),
};

export const payrollAPI = {
  getAll: (params) => API.get('/payroll', { params }),
  process: (data) => API.post('/payroll/process', data),
  downloadPayslip: (id) => API.get(`/payroll/${id}/payslip`, { responseType: 'blob' }),
};

export const taskAPI = {
  getAll: (params) => API.get('/tasks', { params }),
  create: (data) => API.post('/tasks', data),
  update: (id, data) => API.put(`/tasks/${id}`, data),
  delete: (id) => API.delete(`/tasks/${id}`),
  addComment: (id, data) => API.post(`/tasks/${id}/comments`, data),
};

export const performanceAPI = {
  getAll: (params) => API.get('/performance', { params }),
  create: (data) => API.post('/performance', data),
  update: (id, data) => API.put(`/performance/${id}`, data),
};

export const noticeAPI = {
  getAll: (params) => API.get('/notices', { params }),
  create: (data) => API.post('/notices', data),
  update: (id, data) => API.put(`/notices/${id}`, data),
  delete: (id) => API.delete(`/notices/${id}`),
};

export const documentAPI = {
  getByEmployee: (empId) => API.get(`/documents/${empId}`),
  upload: (data) => API.post('/documents', data),
  delete: (id) => API.delete(`/documents/${id}`),
};

export const holidayAPI = {
  getAll: (params) => API.get('/holidays', { params }),
  create: (data) => API.post('/holidays', data),
  update: (id, data) => API.put(`/holidays/${id}`, data),
  delete: (id) => API.delete(`/holidays/${id}`),
};

export const dashboardAPI = {
  getData: () => API.get('/dashboard'),
};

export const notificationAPI = {
  getAll: () => API.get('/notifications'),
  markRead: (id) => API.put(`/notifications/${id}/read`),
  markAllRead: () => API.put('/notifications/read-all'),
};

export const settingsAPI = {
  get: () => API.get('/settings'),
  update: (data) => API.put('/settings', data),
};

export const chatAPI = {
  getChats: () => API.get('/chat/chats'),
  createChat: (data) => API.post('/chat/chats', data),
  getMessages: (chatId) => API.get(`/chat/chats/${chatId}/messages`),
  sendMessage: (chatId, data) => API.post(`/chat/chats/${chatId}/messages`, data),
};
