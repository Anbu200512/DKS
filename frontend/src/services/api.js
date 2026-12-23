import axios from 'axios';

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || '/api', withCredentials: true });

let refreshPromise = null;
const refreshSession = () => {
  if (!refreshPromise) refreshPromise = api.post('/auth/refresh').finally(() => { refreshPromise = null; });
  return refreshPromise;
};

api.interceptors.response.use((r) => r, async (error) => {
  const original = error.config || {};
  const url = String(original.url || '');
  const status = error.response?.status;
  const isAuthEndpoint = ['/auth/login', '/auth/register', '/auth/refresh', '/auth/logout', '/auth/google'].some((p) => url.includes(p));
  const isMe = url.includes('/auth/me');
  const hadSession = typeof document !== 'undefined' && document.cookie.includes('logged_in=');
  const shouldTryRefresh = status === 401 && !original._retry && !isAuthEndpoint && (!isMe || hadSession);
  if (shouldTryRefresh) {
    original._retry = true;
    try {
      await refreshSession();
      return api(original);
    } catch (refreshError) {
      if (refreshError?.response?.status === 401 && hadSession) window.dispatchEvent(new Event('auth:logout'));
      return Promise.reject(refreshError);
    }
  }
  return Promise.reject(error);
});

export default api;
