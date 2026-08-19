import api from './api';

export * from './auth';
export * from './workers';
export * from './jobs';
export * from './chats';
export * from './notifications';
export * from './payments';
export * from './reviews';

// Bookings
export const fetchBookings = (params?: any) => api.get('/bookings/', { params });
export const fetchBooking = (id: number) => api.get(`/bookings/${id}/`);
export const createBooking = (data: any) => api.post('/bookings/', data);
export const updateBooking = (id: number, data: any) => api.patch(`/bookings/${id}/`, data);
export const deleteBooking = (id: number) => api.delete(`/bookings/${id}/`);

// Subscriptions
export const fetchSubscriptions = (params?: any) => api.get('/subscriptions/', { params });
export const createSubscription = (data: any) => api.post('/subscriptions/', data);
