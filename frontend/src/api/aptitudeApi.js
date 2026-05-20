import axiosInstance from './axiosInstance';

export const aptitudeApi = {
  getCategories: () =>
    axiosInstance.get('/api/aptitude/categories'),

  getQuestions: (params) => {
    const query = new URLSearchParams();
    if (params?.category) query.append('category', params.category);
    if (params?.topic) query.append('topic', params.topic);
    if (params?.difficulty) query.append('difficulty', params.difficulty);
    if (params?.limit) query.append('limit', params.limit);
    if (params?.offset) query.append('offset', params.offset);
    return axiosInstance.get(`/api/aptitude/questions?${query.toString()}`);
  },

  recordAttempt: (data) =>
    axiosInstance.post('/api/aptitude/attempt', data),

  getStats: () =>
    axiosInstance.get('/api/aptitude/stats'),

  getTopics: (category) =>
    axiosInstance.get(`/api/aptitude/topics/${category}`),
};

export default aptitudeApi;
