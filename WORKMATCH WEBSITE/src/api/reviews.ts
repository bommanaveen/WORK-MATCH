import api from './api';

export const fetchReviews = (params?: any) =>
  api.get('/reviews/', { params });

export const createReview = (data: { reviewed_user: number; rating: number; comment?: string; job?: number }) =>
  api.post('/reviews/', data);
