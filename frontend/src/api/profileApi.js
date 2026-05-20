import axiosInstance from './axiosInstance';

export const profileApi = {
  getMe: () => axiosInstance.get('/api/profiles/me'),

  getDailyGoals: () => axiosInstance.get('/api/profiles/me/daily-goals'),

  updateMe: (data) =>
    axiosInstance.put('/api/profiles/me', data),

  getProfile: (userId) =>
    axiosInstance.get(`/api/profiles/${userId}`),

  updateProfile: (userId, data) =>
    axiosInstance.put(`/api/profiles/${userId}`, data),
};

export default profileApi;
