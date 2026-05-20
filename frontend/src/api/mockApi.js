import axiosInstance from './axiosInstance';

export const mockApi = {
  getAll: () =>
    axiosInstance.get('/api/mocks'),

  getById: (id) =>
    axiosInstance.get(`/api/mocks/${id}`),

  start: (slug) =>
    axiosInstance.post('/api/mocks/start', { slug }),

  getState: (data) =>
    axiosInstance.post('/api/mocks/state', data),

  openCodingProblem: (data) =>
    axiosInstance.post('/api/mocks/coding/open', data),

  saveCodingDraft: (data) =>
    axiosInstance.post('/api/mocks/coding/save', data),

  runCodingProblem: (data) =>
    axiosInstance.post('/api/mocks/coding/run', data),

  submitCodingProblem: (data) =>
    axiosInstance.post('/api/mocks/coding/submit', data),

  submit: (data) =>
    axiosInstance.post('/api/mocks/submit', data),

  cancel: (data) =>
    axiosInstance.post('/api/mocks/cancel', data),

  getResult: (attemptId) =>
    axiosInstance.get(`/api/mocks/result/${attemptId}`),

  getAttempts: () =>
    axiosInstance.get('/api/mocks/attempts'),

  getAttemptById: (attemptId) =>
    axiosInstance.get(`/api/mocks/attempts/${attemptId}`),
};

export default mockApi;
