import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});

// Request interceptor to add auth token
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('accessToken');
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor to handle token refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    if (error.response?.status === 401 && !original._retry) {
      original._retry = true;
      try {
        const refreshToken = localStorage.getItem('refreshToken');
        const res = await axios.post(`${API_URL}/auth/refresh`, { refreshToken });
        const { accessToken, refreshToken: newRefresh } = res.data.data;
        localStorage.setItem('accessToken', accessToken);
        localStorage.setItem('refreshToken', newRefresh);
        original.headers.Authorization = `Bearer ${accessToken}`;
        return api(original);
      } catch {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        if (typeof window !== 'undefined') window.location.href = '/auth/login';
      }
    }
    return Promise.reject(error);
  },
);

// Auth APIs
export const authApi = {
  register: (data: { email: string; name: string; password: string }) => api.post('/auth/register', data),
  login: (data: { email: string; password: string }) => api.post('/auth/login', data),
  logout: () => api.post('/auth/logout'),
  getMe: () => api.get('/auth/me'),
  refresh: (refreshToken: string) => api.post('/auth/refresh', { refreshToken }),
};

// Practice Cases APIs
export const casesApi = {
  list: (params?: { difficulty?: string; year?: string; page?: number; limit?: number }) => api.get('/practice-cases', { params }),
  getById: (id: string) => api.get(`/practice-cases/${id}`),
};

// Attempts APIs
export const attemptsApi = {
  start: (caseId: string) => api.post('/attempts', { caseId }),
  save: (id: string, data: Record<string, unknown>) => api.put(`/attempts/${id}`, data),
  submit: (id: string, userAnswers: Record<string, unknown>, timeTaken?: number) => api.post(`/attempts/${id}/submit`, { userAnswers, timeTaken }),
  getResult: (id: string) => api.get(`/attempts/${id}/result`),
  myAttempts: (page = 1, limit = 10) => api.get('/attempts/my/all', { params: { page, limit } }),
};

// Tax APIs
export const taxApi = {
  calculate: (data: Record<string, unknown>) => api.post('/tax/calculate', data),
  compare: (data: Record<string, unknown>) => api.post('/tax/compare', data),
  getRules: (year: string) => api.get(`/tax/rules/${year}`),
};

// Recommendation APIs
export const recommendationsApi = {
  generate: (profile: Record<string, unknown>) => api.post('/recommendations', profile),
};

// Article APIs
export const articlesApi = {
  list: (params?: { category?: string; page?: number; limit?: number }) => api.get('/articles', { params }),
  getBySlug: (slug: string) => api.get(`/articles/${slug}`),
  getCategories: () => api.get('/articles/categories'),
};

// Quiz APIs
export const quizApi = {
  getRandom: (count = 10, category?: string) => api.get('/quizzes/random', { params: { count, category } }),
  submit: (answers: Array<{ questionId: string; selectedAnswer: number; timeTakenSec?: number }>) => api.post('/quizzes/submit', { answers }),
  getHistory: (page = 1, limit = 20) => api.get('/quizzes/history', { params: { page, limit } }),
  getStats: () => api.get('/quizzes/stats'),
};

// Reports APIs
export const reportsApi = {
  generate: (attemptId: string) => api.post('/reports/generate', { attemptId }),
  myReports: () => api.get('/reports/my'),
};

// Leaderboard API
export const leaderboardApi = {
  get: (limit = 20) => api.get('/leaderboard', { params: { limit } }),
};

// User APIs
export const userApi = {
  getProfile: () => api.get('/users/profile'),
  updateProfile: (data: { name?: string; avatarUrl?: string }) => api.put('/users/profile', data),
  getStats: () => api.get('/users/stats'),
};

// Admin APIs
export const adminApi = {
  getUsers: (params?: { page?: number; limit?: number; search?: string }) => api.get('/admin/users', { params }),
  getUserDetail: (id: string) => api.get(`/admin/users/${id}`),
  deleteUser: (id: string) => api.delete(`/admin/users/${id}`),
  getAnalytics: () => api.get('/admin/analytics'),
  getTaxRules: () => api.get('/admin/tax-rules'),
  updateTaxRule: (id: string, data: Record<string, unknown>) => api.put(`/admin/tax-rules/${id}`, data),
  createCase: (data: Record<string, unknown>) => api.post('/practice-cases', data),
  updateCase: (id: string, data: Record<string, unknown>) => api.put(`/practice-cases/${id}`, data),
  deleteCase: (id: string) => api.delete(`/practice-cases/${id}`),
  createArticle: (data: Record<string, unknown>) => api.post('/articles', data),
  updateArticle: (id: string, data: Record<string, unknown>) => api.put(`/articles/${id}`, data),
  deleteArticle: (id: string) => api.delete(`/articles/${id}`),
};

export default api;
