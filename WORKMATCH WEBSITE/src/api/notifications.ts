import api from './api';

export const fetchNotifications = (params?: any) =>
  api.get('/notifications/', { params });

export const fetchUnreadNotificationCount = () =>
  api.get('/notifications/unread_count/');

export const markNotificationRead = (id: number) =>
  api.patch(`/notifications/${id}/mark_read/`).catch(() => api.patch(`/notifications/${id}/`, { is_read: true }));

export const markAllNotificationsRead = () =>
  api.post('/notifications/mark_all_read/');
