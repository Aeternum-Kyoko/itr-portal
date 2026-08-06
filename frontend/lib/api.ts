import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

// Simple in-memory cache for GET requests
const apiCache = new Map<string, { data: unknown; timestamp: number }>();
const CACHE_TTL = 30 * 1000; // 30 seconds

const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});

// Request interceptor — cache GET requests
api.interceptors.request.use((config) => {
  if (config.method === 'get' || !config.method) {
    const cacheKey = `${config.url}?${JSON.stringify(config.params || {})}`;
    const cached = apiCache.get(cacheKey);
    if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
      // Return cached response
      config.adapter = () =>
        Promise.resolve({ data: cached.data, status: 200, statusText: 'OK', headers: {}, config, request: {} });
    }
  }
  return config;
});

// Response interceptor — store GET responses in cache + handle token refresh
api.interceptors.response.use(
  (response) => {
    // Cache successful GET responses
    if (response.config.method === 'get' || !response.config.method) {
      const cacheKey = `${response.config.url}?${JSON.stringify(response.config.params || {})}`;
      apiCache.set(cacheKey, { data: response.data, timestamp: Date.now() });
    }
    return response;
  },
  async (error) => {
    const original = error.config;
    if (error.response?.status === 401 && !original._retry) {
      original._retry = true;
      try {
        const res = await axios.post(`${API_URL}/auth/refresh`, {}, { withCredentials: true });
        const { accessToken } = res.data.data;
        original.headers.Authorization = `Bearer ${accessToken}`;
        return api(original);
      } catch {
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

// GST Practice Cases APIs
export const gstCasesApi = {
  list: (params?: { difficulty?: string; returnType?: string; page?: number; limit?: number }) => api.get('/gst/cases', { params }),
  getById: (id: string) => api.get(`/gst/cases/${id}`),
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

// Simulation / Case Study APIs
export const simulationApi = {
  listCases: () => api.get('/simulation/cases'),
  getTiers: () => api.get('/simulation/cases/tiers'),
  getCase: (id: string) => api.get(`/simulation/cases/${id}`),
  startAttempt: (caseId: string) => api.post(`/simulation/cases/${caseId}/start`),
  saveStep: (attemptId: string, step: number, data: Record<string, unknown>) =>
    api.put(`/simulation/attempts/${attemptId}/step`, { step, data }),
  submitAttempt: (attemptId: string, userAnswers: Record<string, unknown>, timeTaken: number) =>
    api.post(`/simulation/attempts/${attemptId}/submit`, { userAnswers, timeTaken }),
  getResult: (attemptId: string) => api.get(`/simulation/attempts/${attemptId}/result`),
  respondToNotice: (attemptId: string, noticeIndex: number, response: string) =>
    api.post(`/simulation/attempts/${attemptId}/notices`, { noticeIndex, response }),
  getAIProfile: () => api.get('/simulation/ai-profile'),
};

// Challenge APIs
export const challengeApi = {
  getToday: () => api.get('/challenges/today'),
  getHistory: (limit = 10) => api.get('/challenges/history', { params: { limit } }),
  submit: (data: { challengeId: string; score: number; timeTakenSec?: number }) => api.post('/challenges/submit', data),
  myHistory: () => api.get('/challenges/my-history'),
  leaderboard: (challengeId: string) => api.get(`/challenges/${challengeId}/leaderboard`),
};

// Gamification APIs
export const gamificationApi = {
  getMyTier: () => api.get('/leaderboard/my-tier'),
  getActiveSeason: () => api.get('/leaderboard/season/active'),
  getSeasonRankings: (seasonId: string) => api.get(`/leaderboard/season/${seasonId}/rankings`),
  getMySeasonRank: (seasonId: string) => api.get(`/leaderboard/season/${seasonId}/my-rank`),
  getStreakCalendar: (days = 30) => api.get('/leaderboard/streak-calendar', { params: { days } }),
  getCertificates: () => api.get('/leaderboard/certificates'),
  verifyCertificate: (certNumber: string) => api.get(`/leaderboard/certificates/verify/${certNumber}`),
};

// Learning Path APIs
export const learningPathApi = {
  list: () => api.get('/learning-paths'),
  detail: (id: string) => api.get(`/learning-paths/${id}`),
  myProgress: () => api.get('/learning-paths/progress'),
  pathProgress: (id: string) => api.get(`/learning-paths/${id}/progress`),
  completeLesson: (pathId: string, lessonId: string) => api.post(`/learning-paths/${pathId}/complete-lesson`, { lessonId }),
  recommended: () => api.get('/learning-paths/recommended'),
};

// ML APIs
export const mlApi = {
  // Adaptive
  getDifficulty: () => api.get('/ml/adaptive/difficulty'),
  getNextCases: (limit = 5) => api.get('/ml/adaptive/next-cases', { params: { limit } }),
  getSimulationCases: (limit = 5) => api.get('/ml/adaptive/simulation-cases', { params: { limit } }),
  getLearningPath: (steps = 10) => api.get('/ml/adaptive/learning-path', { params: { steps } }),
  submitFeedback: (data: { recommendationType: string; itemId: string; rating: number; comment?: string }) =>
    api.post('/ml/adaptive/feedback', data),

  // Prediction
  getScorePrediction: (caseId: string) => api.get(`/ml/prediction/score/${caseId}`),
  getExamReadiness: () => api.get('/ml/prediction/exam-readiness'),
  getWeakAreas: () => api.get('/ml/prediction/weak-areas'),
  getForecast: (days = 30) => api.get('/ml/prediction/forecast', { params: { days } }),
  batchPredict: (caseIds: string[]) => api.post('/ml/prediction/batch', { caseIds }),

  // Content Generation
  generateQuiz: (data: { module?: string; category?: string; count?: number; difficulty?: string; useLlm?: boolean }) =>
    api.post('/ml/content/generate-quiz', data),
  generateCase: (data: { baseCaseId?: string; module?: string; difficulty?: string; count?: number; useLlm?: boolean }) =>
    api.post('/ml/content/generate-case', data),
  generateExplanation: (data: { attemptId: string; mistakeIndex?: number; useLlm?: boolean }) =>
    api.post('/ml/content/generate-explanation', data),
  generateHint: (data: { wizardStep: string; caseId: string; currentData: Record<string, unknown>; useLlm?: boolean }) =>
    api.post('/ml/content/generate-hint', data),
  getAIContent: (status = 'PENDING', limit = 50) => api.get('/ml/content/ai-generated', { params: { status, limit } }),
  approveContent: (id: string) => api.post(`/ml/content/${id}/approve`),
  rejectContent: (id: string) => api.post(`/ml/content/${id}/reject`),

  // Analytics
  getClusters: () => api.get('/ml/analytics/clusters'),
  getAtRisk: () => api.get('/ml/analytics/at-risk'),
  getUserCluster: () => api.get('/ml/analytics/user-cluster'),
  getInsights: () => api.get('/ml/analytics/insights'),
  getContentEffectiveness: () => api.get('/ml/analytics/content-effectiveness'),
  getPlatformTrends: () => api.get('/ml/analytics/platform-trends'),
  retrainClusters: () => api.post('/ml/analytics/retrain-clusters'),

  // Health
  checkHealth: () => api.get('/ml/health'),
};

export default api;
