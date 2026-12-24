import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('trackhire_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.message ||
      error.message ||
      'An unexpected network error occurred';
    const details = error.response?.data?.details || null;
    const err = new Error(message);
    err.status = error.response?.status;
    err.details = details;
    return Promise.reject(err);
  }
);

export const authApi = {
  register: (payload) => api.post('/auth/register', payload).then((r) => r.data.data),
  login: (payload) => api.post('/auth/login', payload).then((r) => r.data.data),
  me: () => api.get('/auth/me').then((r) => r.data.data.user),
  updateMe: (payload) => api.patch('/auth/me', payload).then((r) => r.data.data.user),
};

export const applicationApi = {
  list: (params) => api.get('/applications', { params }).then((r) => r.data.data),
  getById: (id) => api.get(`/applications/${id}`).then((r) => r.data.data.application),
  create: (payload) =>
    api.post('/applications', payload).then((r) => r.data.data.application),
  update: (id, payload) =>
    api.put(`/applications/${id}`, payload).then((r) => r.data.data.application),
  updateStatus: (id, payload) =>
    api.patch(`/applications/${id}/status`, payload).then((r) => r.data.data.application),
  remove: (id) => api.delete(`/applications/${id}`).then((r) => r.data),
  addInterview: (id, payload) =>
    api
      .post(`/applications/${id}/interviews`, payload)
      .then((r) => r.data.data.application),
  updateInterview: (id, interviewId, payload) =>
    api
      .patch(`/applications/${id}/interviews/${interviewId}`, payload)
      .then((r) => r.data.data.application),
  deleteInterview: (id, interviewId) =>
    api
      .delete(`/applications/${id}/interviews/${interviewId}`)
      .then((r) => r.data.data.application),
  listInterviews: (params) =>
    api.get('/applications/interviews/all', { params }).then((r) => r.data.data.interviews),
};

export const analyticsApi = {
  getOverview: () => api.get('/analytics/overview').then((r) => r.data.data),
};

export default api;
