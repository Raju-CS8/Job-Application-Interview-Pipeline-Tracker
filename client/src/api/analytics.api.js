import apiClient from './client';

export const analyticsApi = {
  getOverview: () => apiClient.get('/analytics/overview').then((r) => r.data.data),
};
