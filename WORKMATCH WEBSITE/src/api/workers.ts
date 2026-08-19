import api from '../api/api';

export const fetchCategories = () => api.get('/workers/categories/');

export const fetchWorkerProfiles = (params?: any) =>
  api.get('/workers/profiles/', { params }).catch(() => api.get('/workers/workerprofile/', { params }));

export const fetchWorkerProfile = (id: number) =>
  api.get(`/workers/profiles/${id}/`).catch(() => api.get(`/workers/workerprofile/${id}/`));
