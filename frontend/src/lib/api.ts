import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

/** Configured Axios instance for all API calls */
export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Request interceptor — attach JWT token
api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('fintrack_token');
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

// Response interceptor — handle 401
api.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response?.status === 401 && typeof window !== 'undefined') {
      localStorage.removeItem('fintrack_token');
      localStorage.removeItem('fintrack_user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  },
);

type ApiErrorPayload = {
  message?: string | string[];
  error?: string;
  errors?: string[];
};

export function getApiErrorMessage(
  error: unknown,
  fallback = 'Request failed',
): string {
  const axiosError = error as AxiosError<ApiErrorPayload>;
  const data = axiosError?.response?.data;

  if (Array.isArray(data?.message) && data.message.length > 0) {
    return data.message.join('; ');
  }
  if (typeof data?.message === 'string' && data.message.trim()) {
    return data.message;
  }
  if (Array.isArray(data?.errors) && data.errors.length > 0) {
    return data.errors.join('; ');
  }
  if (typeof data?.error === 'string' && data.error.trim()) {
    return data.error;
  }
  if (axiosError?.message) {
    return axiosError.message;
  }
  return fallback;
}

// ─── Auth API ────────────────────────────────────────────────
export const authApi = {
  register: (data: { email: string; name: string; password: string }) =>
    api.post('/auth/register', data),
  login: (data: { email: string; password: string }) =>
    api.post('/auth/login', data),
  getProfile: () => api.get('/auth/profile'),
};

// ─── Transactions API ────────────────────────────────────────
export const transactionsApi = {
  getAll: (params?: Record<string, unknown>) =>
    api.get('/transactions', { params }),
  getRecent: (count = 5) =>
    api.get('/transactions/recent', { params: { count } }),
  getMonthlySummary: (year: number, month: number) =>
    api.get('/transactions/summary/monthly', { params: { year, month } }),
  getByCategory: (startDate: string, endDate: string) =>
    api.get('/transactions/summary/by-category', { params: { startDate, endDate } }),
  getOne: (id: string) => api.get(`/transactions/${id}`),
  create: (data: Record<string, unknown>) => api.post('/transactions', data),
  update: (id: string, data: Record<string, unknown>) =>
    api.put(`/transactions/${id}`, data),
  delete: (id: string) => api.delete(`/transactions/${id}`),
};

// ─── Categories API ──────────────────────────────────────────
export const categoriesApi = {
  getAll: (type?: string) =>
    api.get('/categories', { params: type ? { type } : {} }),
  create: (data: Record<string, unknown>) => api.post('/categories', data),
  update: (id: string, data: Record<string, unknown>) =>
    api.put(`/categories/${id}`, data),
  delete: (id: string) => api.delete(`/categories/${id}`),
};

// ─── Budgets API ─────────────────────────────────────────────
export const budgetsApi = {
  getAll: () => api.get('/budgets'),
  create: (data: Record<string, unknown>) => api.post('/budgets', data),
  update: (id: string, data: Record<string, unknown>) =>
    api.put(`/budgets/${id}`, data),
  delete: (id: string) => api.delete(`/budgets/${id}`),
};

// ─── Goals API ───────────────────────────────────────────────
export const goalsApi = {
  getAll: () => api.get('/goals'),
  getSummary: () => api.get('/goals/summary'),
  create: (data: Record<string, unknown>) => api.post('/goals', data),
  contribute: (id: string, amount: number) =>
    api.post(`/goals/${id}/contribute`, { amount }),
  update: (id: string, data: Record<string, unknown>) =>
    api.put(`/goals/${id}`, data),
  delete: (id: string) => api.delete(`/goals/${id}`),
};

// ─── Analytics API ───────────────────────────────────────────
export const analyticsApi = {
  getDashboard: () => api.get('/analytics/dashboard'),
  getTrends: (months = 6) =>
    api.get('/analytics/trends', { params: { months } }),
  getCategoryBreakdown: (startDate: string, endDate: string) =>
    api.get('/analytics/categories', { params: { startDate, endDate } }),
  getDailySpending: (year: number, month: number) =>
    api.get('/analytics/daily', { params: { year, month } }),
};

// ─── Currencies API ──────────────────────────────────────────
export const currenciesApi = {
  getAll: () => api.get('/currencies'),
  convert: (amount: number, from: string, to: string) =>
    api.get('/currencies/convert', { params: { amount, from, to } }),
};
