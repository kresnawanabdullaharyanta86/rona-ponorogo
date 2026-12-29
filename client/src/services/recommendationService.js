import api from './api';

export const getRecommendations = async payload =>
  (await api.post('/recommendations', payload)).data.data;
