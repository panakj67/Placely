import axiosInstance from './axiosInstance';

export const problemsApi = {
  getAll: () =>
    axiosInstance.get('/api/problems'),

  getBySlug: (slug) =>
    axiosInstance.get(`/api/problems/${slug}`),

  getDashboardStats: () =>
    axiosInstance.get('/api/problems/dashboard/stats'),

  submit: (data) =>
    axiosInstance.post('/api/problems/submit', data),

  run: (data) =>
    axiosInstance.post('/api/problems/run', data),

  getSubmission: (id) =>
    axiosInstance.get(`/api/problems/submissions/${id}`),

  getStatus: (problemId) =>
    axiosInstance.get(`/api/problems/status/${problemId}`),
};

export default problemsApi;
