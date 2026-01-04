import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => api.post('/auth/register', userData),
  getMe: () => api.get('/auth/me'),
};

// Cases API
export const casesAPI = {
  getAll: (params) => api.get('/cases', { params }),
  getById: (id) => api.get(`/cases/${id}`),
  create: (caseData) => api.post('/cases', caseData),
  update: (id, caseData) => api.put(`/cases/${id}`, caseData),
  delete: (id) => api.delete(`/cases/${id}`),
  assign: (id, dcaId) => api.put(`/cases/${id}/assign`, { dcaId }),
  updateStatus: (id, statusData) => api.put(`/cases/${id}/status`, statusData),
};

// DCAs API
export const dcasAPI = {
  getAll: () => api.get('/dcas'),
  getById: (id) => api.get(`/dcas/${id}`),
  create: (dcaData) => api.post('/dcas', dcaData),
  update: (id, dcaData) => api.put(`/dcas/${id}`, dcaData),
  delete: (id) => api.delete(`/dcas/${id}`),
};

// Dashboard API
export const dashboardAPI = {
  getAdmin: () => api.get('/dashboard/admin'),
  getDCA: () => api.get('/dashboard/dca'),
};

export default api;
