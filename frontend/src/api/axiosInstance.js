import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000';

const axiosInstance = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor: attach JWT token
axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor: handle unauthorized sessions safely
axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const status = error.response?.status;
    const url = String(error.config?.url || "");
    const isAuthLoginFlow =
      url.includes("/api/auth/login") ||
      url.includes("/api/auth/register") ||
      url.includes("/api/auth/google") ||
      url.includes("/api/auth/verify-otp") ||
      url.includes("/api/auth/resend-otp") ||
      url.includes("/api/auth/set-password") ||
      url.includes("/api/auth/forgot-password") ||
      url.includes("/api/auth/reset-password");
    if (status === 401 && !isAuthLoginFlow) {
      if (typeof window !== "undefined") {
        localStorage.removeItem('auth_token');
        localStorage.removeItem('refresh_token');
        window.location.href = '/auth';
      }
    }

    return Promise.reject(error);
  }
);

export default axiosInstance;
