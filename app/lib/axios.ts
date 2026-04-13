/**
 * FILE 1 - axios.ts
 * -----------------
 * Single Axios instance used by the entire app.
 * Handles:
 *   • Base URL configuration
 *   • Attaching JWT Bearer token to every outgoing request
 *   • Auto-refreshing the access token on 401 (one retry)
 *   • Redirecting to /login when refresh also fails
 *   • Normalising error messages before they reach callers
 */

import axios, {
  AxiosInstance,
  AxiosRequestConfig,
  AxiosResponse,
  InternalAxiosRequestConfig,
} from 'axios';

// ── Constants ──────────────────────────────────────────────────────────────
export const BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8000/api';

export const AUTH_BASE =
  BASE_URL.replace('/api', '');

// ── Create instance ────────────────────────────────────────────────────────
const axiosInstance: AxiosInstance = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 30_000,
});

// ── Request interceptor - attach Bearer token ──────────────────────────────
axiosInstance.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('access_token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// ── Response interceptor - auto-refresh + error normalisation ─────────────
let isRefreshing = false;
// Queue of requests waiting while token refreshes
let failedQueue: Array<{ resolve: (v: unknown) => void; reject: (e: unknown) => void }> = [];

const processQueue = (error: unknown, token: string | null) => {
  failedQueue.forEach(({ resolve, reject }) =>
    error ? reject(error) : resolve(token),
  );
  failedQueue = [];
};

axiosInstance.interceptors.response.use(
  (response: AxiosResponse) => response,

  async (error) => {
    const originalRequest = error.config as AxiosRequestConfig & { _retry?: boolean };

    // ── Auto-refresh on 401 ──────────────────────────────────────────────
    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        // Queue this request until refresh completes
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            if (originalRequest.headers) {
              (originalRequest.headers as Record<string, string>).Authorization = `Bearer ${token}`;
            }
            return axiosInstance(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      const refreshToken = typeof window !== 'undefined'
        ? localStorage.getItem('refresh_token')
        : null;

      if (!refreshToken) {
        processQueue(new Error('No refresh token'), null);
        isRefreshing = false;
        _redirectToLogin();
        return Promise.reject(error);
      }

      try {
        const { data } = await axios.post(
          `${AUTH_BASE}/api/auth/refresh/`,
          { refresh: refreshToken },
        );
        const newAccess: string = data.access;
        localStorage.setItem('access_token', newAccess);

        // Retry original request with new token
        if (originalRequest.headers) {
          (originalRequest.headers as Record<string, string>).Authorization = `Bearer ${newAccess}`;
        }
        processQueue(null, newAccess);
        return axiosInstance(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        _redirectToLogin();
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    // ── Normalise error message ────────────────────────────────────────
    const message: string =
      error.response?.data?.detail ??
      error.response?.data?.message ??
      (typeof error.response?.data === 'string' ? error.response.data : null) ??
      error.message ??
      'An unexpected error occurred';

    return Promise.reject(new Error(message));
  },
);

function _redirectToLogin() {
  if (typeof window !== 'undefined' && window.location.pathname !== '/login') {
    window.location.href = '/login';
  }
}

export default axiosInstance;
