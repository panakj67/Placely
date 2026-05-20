import axiosInstance from './axiosInstance';

export const adminApi = {
  // MCQ management
  getMcqs: () =>
    axiosInstance.get('/api/admin/mcqs'),

  createMcq: (data) =>
    axiosInstance.post('/api/admin/mcqs', data),

  updateMcq: (id, data) =>
    axiosInstance.post('/api/admin/mcqs', { ...data, id }),

  deleteMcq: (id) =>
    axiosInstance.delete(`/api/admin/mcqs/${id}`),

  // Problem management
  getProblems: () =>
    axiosInstance.get('/api/admin/problems'),

  createProblem: (data) =>
    axiosInstance.post('/api/admin/problems', data),

  updateProblem: (id, data) =>
    axiosInstance.post('/api/admin/problems', { ...data, id }),

  deleteProblem: (id) =>
    axiosInstance.delete(`/api/admin/problems/${id}`),

  getProblemById: (id) =>
    axiosInstance.get(`/api/admin/problems/${id}`),

  // Mock test management
  getMocks: () =>
    axiosInstance.get('/api/admin/mocks'),

  createMock: (data) =>
    axiosInstance.post('/api/admin/mocks', data),

  updateMock: (id, data) =>
    axiosInstance.post('/api/admin/mocks', { ...data, id }),

  deleteMock: (id) =>
    axiosInstance.delete(`/api/admin/mocks/${id}`),

  getMockAssignments: (testId) =>
    axiosInstance.get(`/api/admin/mocks/${testId}/assignments`),

  createMockAssignment: (testId, data) =>
    axiosInstance.post(`/api/admin/mocks/${testId}/assignments`, data),

  getMockCodeAssignments: (testId) =>
    axiosInstance.get(`/api/admin/mocks/${testId}/code-assignments`),

  createMockCodeAssignment: (testId, data) =>
    axiosInstance.post(`/api/admin/mocks/${testId}/code-assignments`, data),

  // Category management
  getCategories: () =>
    axiosInstance.get('/api/admin/categories'),

  createAptitudeCategory: (data) =>
    axiosInstance.post('/api/admin/categories/aptitude', data),

  deleteAptitudeCategory: (id) =>
    axiosInstance.delete(`/api/admin/categories/aptitude/${id}`),

  // Topic management
  createAptitudeTopic: (data) =>
    axiosInstance.post('/api/admin/topics/aptitude', data),
  deleteAptitudeTopic: (id) =>
    axiosInstance.delete(`/api/admin/topics/aptitude/${id}`),

  createDsaTopic: (data) =>
    axiosInstance.post('/api/admin/topics/dsa', data),
  deleteDsaTopic: (id) =>
    axiosInstance.delete(`/api/admin/topics/dsa/${id}`),

  // User management
  getUsers: () =>
    axiosInstance.get('/api/admin/users'),

  toggleAdminRole: (userId, makeAdmin) =>
    axiosInstance.post('/api/admin/users/toggle-admin', { userId, makeAdmin }),

  grantSubscription: (userId) =>
    axiosInstance.post('/api/admin/users/grant-subscription', { userId }),

  revokeSubscription: (userId) =>
    axiosInstance.post('/api/admin/users/revoke-subscription', { userId }),
  getDashboard: () =>
    axiosInstance.get('/api/admin/dashboard'),

  // AI stats
  getAIStats: () =>
    axiosInstance.get('/api/admin/ai-stats'),

  getDashboard: () =>
    axiosInstance.get('/api/admin/dashboard'),
};

export default adminApi;
