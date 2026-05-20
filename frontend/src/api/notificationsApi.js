import axiosInstance from './axiosInstance';

export const notificationsApi = {
  listUnread: () => axiosInstance.get('/api/notifications'),
  markRead: (id) => axiosInstance.post(`/api/notifications/${id}/read`),
  markAllRead: () => axiosInstance.post('/api/notifications/read-all'),
};

export default notificationsApi;