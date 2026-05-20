import axiosInstance from './axiosInstance';

export const mentorApi = {
  analyzePerformance: () =>
    axiosInstance.get('/api/mentor/analyze'),

  chat: (data) =>
    axiosInstance.post('/api/mentor/chat', data),

  getConversations: () =>
    axiosInstance.get('/api/mentor/conversations'),

  createConversation: (data) =>
    axiosInstance.post('/api/mentor/conversations', data),

  deleteConversation: (conversationId) =>
    axiosInstance.delete(`/api/mentor/conversations/${conversationId}`),

  sendMessage: (data) =>
    axiosInstance.post('/api/mentor/messages', data),

  getMessages: (conversationId) =>
    axiosInstance.post('/api/mentor/messages', { conversationId }),

  getDailyPlan: () =>
    axiosInstance.get('/api/mentor/daily-plan'),

  regenerateDailyPlan: () =>
    axiosInstance.post('/api/mentor/daily-plan/regenerate'),

  getMockEvaluation: (attemptId) =>
    axiosInstance.get(`/api/mentor/mock-evaluation/${attemptId}`),
};

export default mentorApi;
