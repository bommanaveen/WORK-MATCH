import api from '../api/api';

export const login = (data: { email: string; password: string }) =>
  api.post('/auth/login/', data);

export const register = (data: any) =>
  api.post('/auth/register/', data);

export const sendOTP = (payload: { email: string; type?: 'register' | 'reset' }) =>
  api.post('/auth/send-otp/', payload);

export const verifyOTP = (payload: { email: string; otp: string }) =>
  api.post('/auth/verify-otp/', payload);

export const forgotPassword = (payload: { email: string; otp: string; password: string; password2: string }) =>
  api.post('/auth/forgot-password/', payload);

export const changePassword = (payload: { old_password: string; new_password: string }) =>
  api.post('/auth/change-password/', payload);

export const me = () =>
  api.get('/auth/me/');

export const updateMe = (data: any) =>
  api.patch('/auth/me/', data);

export const logout = (refreshToken: string) =>
  api.post('/auth/logout/', { refresh: refreshToken });

export const refreshToken = (refreshToken: string) =>
  api.post('/auth/token/refresh/', { refresh: refreshToken });
