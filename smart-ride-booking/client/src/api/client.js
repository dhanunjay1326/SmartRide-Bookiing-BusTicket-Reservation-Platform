import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || '/api';

let authToken = sessionStorage.getItem('sr_access_token') || null;

export const setAuthToken = (token) => {
  authToken = token;
  if (token) sessionStorage.setItem('sr_access_token', token);
  else sessionStorage.removeItem('sr_access_token');
};

export const getAuthToken = () => authToken;

const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  timeout: 20000,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  if (authToken) config.headers.Authorization = `Bearer ${authToken}`;
  return config;
});

api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const status = error.response?.status;
    const payload = error.response?.data;
    if (status === 401 && !error.config?.url?.includes('/auth/refresh')) {
      setAuthToken(null);
      window.dispatchEvent(new CustomEvent('sr:unauthorized'));
    }
    const message = payload?.message || error.message || 'Something went wrong';
    const enhanced = new Error(message);
    enhanced.status = status;
    enhanced.details = payload?.details;
    enhanced.response = error.response;
    return Promise.reject(enhanced);
  },
);

export const apiClient = api;

export async function downloadFile(path, filename, options = {}) {
  const response = await api.get(path, { ...options, responseType: 'blob' });
  const url = window.URL.createObjectURL(new Blob([response]));
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.URL.revokeObjectURL(url);
}

export default api;
