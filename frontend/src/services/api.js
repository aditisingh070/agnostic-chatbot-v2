import axios from 'axios';

const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE,
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('adminToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('adminToken');
      window.location.href = '/admin/login';
    }
    return Promise.reject(error.response?.data || error);
  }
);

export const chatAPI = {
  sendMessage: (message, sessionId, preferredLanguage) =>
    api.post('/chat/message', { message, sessionId, preferredLanguage }),
  getHistory: (sessionId) => api.get(`/chat/history/${sessionId}`),
  submitFeedback: (data) => api.post('/chat/feedback', data),
};

export const authAPI = {
  login: (email, password) => api.post('/auth/login', { email, password }),
  getMe: () => api.get('/auth/me'),
  changePassword: (data) => api.put('/auth/change-password', data),
};

export const faqAPI = {
  getAll: (params) => api.get('/faqs', { params }),
  create: (data) => api.post('/faqs', data),
  update: (id, data) => api.put(`/faqs/${id}`, data),
  remove: (id) => api.delete(`/faqs/${id}`),
};

export const noticeAPI = {
  getAll: (params) => api.get('/notices', { params }),
  create: (formData) =>
    api.post('/notices', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  update: (id, data) => api.put(`/notices/${id}`, data),
  remove: (id) => api.delete(`/notices/${id}`),
};

export const adminAPI = {
  getStats: () => api.get('/admin/stats'),
  getLogs: (params) => api.get('/admin/logs', { params }),
  getUnresolved: (params) => api.get('/admin/unresolved', { params }),
  resolveQuery: (id, resolution) =>
    api.put(`/admin/unresolved/${id}/resolve`, { resolution }),
  getFeedback: (params) => api.get('/admin/feedback', { params }),
};

export default api;
