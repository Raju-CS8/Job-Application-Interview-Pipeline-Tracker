import apiClient from './client';

export const applicationApi = {
  list: (params) =>
    apiClient.get('/applications', { params }).then((r) => r.data.data),
  getById: (id) =>
    apiClient.get(`/applications/${id}`).then((r) => r.data.data.application),
  create: (payload) =>
    apiClient.post('/applications', payload).then((r) => r.data.data.application),
  update: (id, payload) =>
    apiClient.put(`/applications/${id}`, payload).then((r) => r.data.data.application),
  updateStatus: (id, payload) =>
    apiClient
      .patch(`/applications/${id}/status`, payload)
      .then((r) => r.data.data.application),
  remove: (id) => apiClient.delete(`/applications/${id}`).then((r) => r.data),
  addInterview: (id, payload) =>
    apiClient
      .post(`/applications/${id}/interviews`, payload)
      .then((r) => r.data.data.application),
  updateInterview: (id, interviewId, payload) =>
    apiClient
      .patch(`/applications/${id}/interviews/${interviewId}`, payload)
      .then((r) => r.data.data.application),
  deleteInterview: (id, interviewId) =>
    apiClient
      .delete(`/applications/${id}/interviews/${interviewId}`)
      .then((r) => r.data.data.application),
  listInterviews: (params) =>
    apiClient
      .get('/applications/interviews/all', { params })
      .then((r) => r.data.data.interviews),
};
