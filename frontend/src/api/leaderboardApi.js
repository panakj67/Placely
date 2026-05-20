import axiosInstance from './axiosInstance';

export const leaderboardApi = {
  getLeaderboard: (params) => {
    const query = new URLSearchParams();
    if (params?.period) query.append('period', params.period);
    if (params?.limit) query.append('limit', params.limit);
    if (params?.offset) query.append('offset', params.offset);
    return axiosInstance.get(`/api/leaderboard?${query.toString()}`);
  },
};

export default leaderboardApi;
