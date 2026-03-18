import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({ baseURL: API_URL, headers: { 'Content-Type': 'application/json' } });

api.interceptors.request.use(config => {
  const token = localStorage.getItem('habitflow_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  r => r,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('habitflow_token');
      window.location.href = '/signin';
    }
    return Promise.reject(err);
  }
);

const apiService = {
  // Auth
  register: (data) => api.post('/auth/register', data).then(r => r.data),
  login: (data) => api.post('/auth/login', data).then(r => r.data),
  getMe: () => api.get('/auth/me').then(r => r.data),

  // Habits
  getHabits: () => api.get('/habits').then(r => r.data),
  getTodayHabits: () => api.get('/habits/today').then(r => r.data),
  getDailyHabits: (date) => api.get(`/habits/daily/${date}`).then(r => r.data),
  createHabit: (data) => api.post('/habits', data).then(r => r.data),
  updateHabit: (id, data) => api.put(`/habits/${id}`, data).then(r => r.data),
  deleteHabit: (id) => api.delete(`/habits/${id}`).then(r => r.data),
  completeHabit: (id, data) => api.post(`/habits/${id}/complete`, data || {}).then(r => r.data),
  getHabitProgress: () => api.get('/habits/progress').then(r => r.data),
  getHabitStats: () => api.get('/habits/stats').then(r => r.data),

  // Users
  getProfile: () => api.get('/users/profile').then(r => r.data),
  updateProfile: (data) => api.put('/users/profile', data).then(r => r.data),
  getNotificationSettings: () => api.get('/users/notifications').then(r => r.data),
  updateNotificationSettings: (data) => api.put('/users/notifications', data).then(r => r.data),
  searchUsers: (q) => api.get(`/users/search?q=${encodeURIComponent(q)}`).then(r => r.data),
  sendFriendRequest: (userId) => api.post(`/users/friend-requests/${userId}`).then(r => r.data),
  getFriendRequests: () => api.get('/users/friend-requests').then(r => r.data),
  respondToFriendRequest: (reqId, status) => api.put(`/users/friend-requests/${reqId}`, { status }).then(r => r.data),
  removeFriend: (userId) => api.delete(`/users/friends/${userId}`).then(r => r.data),

  // Leaderboard
  getLeaderboard: () => api.get('/leaderboard').then(r => r.data),
  getFriendLeaderboard: () => api.get('/leaderboard/friends').then(r => r.data),
  createChallenge: (userId) => api.post('/leaderboard/challenge', { challengedUserId: userId }).then(r => r.data),
  getChallenges: () => api.get('/leaderboard/challenges').then(r => r.data),

  // Prizes
  getPrizes: () => api.get('/prizes').then(r => r.data),
  claimPrize: (prizeId) => api.post(`/prizes/${prizeId}/claim`).then(r => r.data),

  // Social
  getFeed: () => api.get('/social/feed').then(r => r.data),
  createPost: (data) => api.post('/social/posts', data).then(r => r.data),
  likePost: (postId) => api.post(`/social/posts/${postId}/like`).then(r => r.data),
  commentPost: (postId, content) => api.post(`/social/posts/${postId}/comments`, { content }).then(r => r.data),
  deletePost: (postId) => api.delete(`/social/posts/${postId}`).then(r => r.data),
};

export default apiService;
