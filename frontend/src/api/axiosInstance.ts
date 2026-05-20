import axios from 'axios';

const API_BASE = typeof window !== 'undefined' ? (import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000') : 'http://localhost:4000';

const axiosInstance = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor: attach JWT token
axiosInstance.interceptors.request.use(
  (config) => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('auth_token') : null;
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
      url.includes("/api/auth/google");
      // On 401, try to refresh the session once before forcing logout
      if (status === 401 && !isAuthLoginFlow) {
        console.debug("axiosInstance: 401 for", url);
        try {
          const originalRequest = error.config;
          // Prevent retry loops
          if (originalRequest && !originalRequest._retry) {
            originalRequest._retry = true;
            const refreshToken = typeof window !== 'undefined' ? localStorage.getItem('refresh_token') : null;
            console.debug("axiosInstance: attempting refresh, hasRefresh=", !!refreshToken);
            if (refreshToken) {
              // Use the default axios instance to avoid interceptors
              const resp = await (await import('axios')).default.post(`${API_BASE}/api/auth/refresh`, { refreshToken }, { headers: { 'Content-Type': 'application/json' } });
              console.debug("axiosInstance: refresh response status", resp?.status);
              if (resp?.data?.token) {
                console.debug("axiosInstance: refresh returned token len", String(resp.data.token).length);
                localStorage.setItem('auth_token', String(resp.data.token));
                if (resp.data.refreshToken) localStorage.setItem('refresh_token', String(resp.data.refreshToken));
                else localStorage.removeItem('refresh_token');
                // Update the failed request with new token and retry
                originalRequest.headers = originalRequest.headers || {};
                originalRequest.headers.Authorization = `Bearer ${String(resp.data.token)}`;
                return axiosInstance(originalRequest);
              }
            }
          }
        } catch (err) {
          console.debug("axiosInstance: refresh attempt failed", err?.message || err);
          // fallthrough to logout
        }

        console.debug("axiosInstance: clearing tokens and redirecting to /auth");
        if (typeof window !== 'undefined') {
          localStorage.removeItem('auth_token');
          localStorage.removeItem('refresh_token');
          window.location.href = '/auth';
        }
      }

    return Promise.reject(error);
  }
);

export default axiosInstance;
