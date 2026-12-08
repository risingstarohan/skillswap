import axios from 'axios';

export const TOKEN_KEY = 'skillswap_token';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api',
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  try {
    const token = localStorage.getItem(TOKEN_KEY);
    if (token) config.headers.Authorization = `Bearer ${token}`;
  } catch { /* storage unavailable */ }
  return config;
});

const PUBLIC_PATHS = ['/', '/login', '/register'];

api.interceptors.response.use(
  (res) => res,
  (error) => {
    const url = error.config?.url || '';
    const isAuthCall = url.includes('/auth/login') || url.includes('/auth/register');
    if (error.response?.status === 401 && !isAuthCall) {
      try { localStorage.removeItem(TOKEN_KEY); } catch { /* ignore */ }
      if (!PUBLIC_PATHS.includes(window.location.pathname)) window.location.assign('/login');
    }
    return Promise.reject(error);
  }
);

export default api;
