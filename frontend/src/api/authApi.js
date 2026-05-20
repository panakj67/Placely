import axiosInstance from './axiosInstance';

export const authApi = {
  login: (email, password) =>
    axiosInstance.post('/api/auth/login', { email, password }),

  register: (email, password) =>
    axiosInstance.post('/api/auth/register', { email, password }),

  verifyOtp: (email, otp) =>
    axiosInstance.post('/api/auth/verify-otp', { email, otp }),

  resendOtp: (email) =>
    axiosInstance.post('/api/auth/resend-otp', { email }),

  setPassword: (email, password) =>
    axiosInstance.post('/api/auth/set-password', { email, password }),

  getMe: () => axiosInstance.get('/api/auth/me'),

  logout: () => axiosInstance.post('/api/auth/logout'),

  refresh: (refreshToken) =>
    axiosInstance.post('/api/auth/refresh', { refreshToken }),

  forgotPassword: (email) =>
    axiosInstance.post('/api/auth/forgot-password', { email }),

  resetPassword: (email, otp, newPassword) =>
    axiosInstance.post('/api/auth/reset-password', { email, otp, newPassword }),
};

export default authApi;
