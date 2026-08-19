import axios from 'axios';

const rawBaseURL = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000';
// Ensure base URL ends with /api
const baseURL = rawBaseURL.endsWith('/api') ? rawBaseURL : `${rawBaseURL}/api`;

const api = axios.create({
  baseURL,
});

// Request interceptor – add JWT access token if present
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor – handle token refresh on 401
api.interceptors.response.use(undefined, async (error) => {
  const originalRequest = error.config;
  
  // Do not attempt token refresh for auth endpoints or if already retried
  if (
    !error.response ||
    !originalRequest ||
    originalRequest._retry ||
    originalRequest.url?.includes('/auth/token/refresh') ||
    originalRequest.url?.includes('/auth/login') ||
    originalRequest.url?.includes('/auth/register')
  ) {
    return Promise.reject(error);
  }

  if (error.response.status === 401) {
    originalRequest._retry = true;
    const refreshToken = localStorage.getItem('refreshToken');
    if (!refreshToken) {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      return Promise.reject(error);
    }
    try {
      const response = await axios.post(`${baseURL}/auth/token/refresh/`, { refresh: refreshToken });
      const access = response.data?.access || response.data?.tokens?.access;
      if (access) {
        localStorage.setItem('accessToken', access);
        originalRequest.headers.Authorization = `Bearer ${access}`;
        return api(originalRequest);
      }
    } catch (refreshError) {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      return Promise.reject(refreshError);
    }
  }
  return Promise.reject(error);
});

export default api;
