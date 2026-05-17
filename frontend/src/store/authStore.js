import { create } from 'zustand';
import { authAPI } from '../services/api';

const useAuthStore = create((set, get) => ({
  user: null,
  token: localStorage.getItem('ems_token') || null,
  loading: false,
  error: null,

  login: async (credentials) => {
    set({ loading: true, error: null });
    try {
      const { data } = await authAPI.login(credentials);
      localStorage.setItem('ems_token', data.token);
      set({ user: data.user, token: data.token, loading: false });
      return data;
    } catch (err) {
      const msg = err.response?.data?.message || 'Login failed';
      set({ error: msg, loading: false });
      throw new Error(msg);
    }
  },

  logout: () => {
    localStorage.removeItem('ems_token');
    set({ user: null, token: null });
    window.location.href = '/login';
  },

  fetchMe: async () => {
    try {
      const { data } = await authAPI.getMe();
      set({ user: data.user });
    } catch {
      localStorage.removeItem('ems_token');
      set({ user: null, token: null });
    }
  },

  isAdmin: () => get().user?.role === 'admin',
  isHR: () => ['admin', 'hr'].includes(get().user?.role),
  isEmployee: () => get().user?.role === 'employee',
}));

export default useAuthStore;
