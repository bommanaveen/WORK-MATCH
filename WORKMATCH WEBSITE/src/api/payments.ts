import api from './api';

export const fetchPayments = (params?: any) =>
  api.get('/payments/', { params });

export const createPayment = (data: any) =>
  api.post('/payments/', data);

export const markPaymentCompleted = (id: number) =>
  api.patch(`/payments/${id}/mark_completed/`);
