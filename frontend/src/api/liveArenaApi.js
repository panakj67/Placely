import axiosInstance from "./axiosInstance";

const liveArenaApi = {
  listTests: () => axiosInstance.get("/api/live-arena/tests"),
  getEditData: (testId) => axiosInstance.get(`/api/live-arena/admin/tests/${testId}/edit-data`),
  createLiveTest: (payload) => axiosInstance.post("/api/live-arena/admin/tests", payload),
  updateLiveTest: (testId, payload) => axiosInstance.put(`/api/live-arena/admin/tests/${testId}`, payload),
  deleteLiveTest: (testId) => axiosInstance.delete(`/api/live-arena/admin/tests/${testId}`),
  joinLiveTest: (testId) => axiosInstance.post(`/api/live-arena/${testId}/join`),
  startAttempt: (testId) => axiosInstance.post(`/api/live-arena/${testId}/start`),
  saveAnswer: (testId, payload) => axiosInstance.post(`/api/live-arena/${testId}/answer`, payload),
  saveCodingProgress: (testId, payload) => axiosInstance.post(`/api/live-arena/${testId}/coding-progress`, payload),
  saveState: (testId, payload) => axiosInstance.post(`/api/live-arena/${testId}/state`, payload),
  submit: (testId) => axiosInstance.post(`/api/live-arena/${testId}/submit`),
  antiCheat: (testId, payload) => axiosInstance.post(`/api/live-arena/${testId}/anti-cheat`, payload),
  getLeaderboard: (testId) => axiosInstance.get(`/api/live-arena/${testId}/leaderboard`),
  getResult: (attemptId) => axiosInstance.get(`/api/live-arena/attempt/${attemptId}/result`),
  getWeeklyRankings: () => axiosInstance.get("/api/live-arena/rankings/weekly"),
};

export default liveArenaApi;
