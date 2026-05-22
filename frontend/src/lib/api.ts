import axios from 'axios';
import { getToken, removeToken } from './auth';

export interface Result<T = unknown> {
  success: boolean;
  errorMsg?: string;
  data?: T;
  total?: number;
}

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8081',
  timeout: 10000,
});

api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers.authorization = token;
  }
  return config;
});

api.interceptors.response.use(
  (response) => {
    const res: Result = response.data;
    if (!res.success) {
      return Promise.reject(new Error(res.errorMsg || '请求失败'));
    }
    return res as any;
  },
  (error) => {
    if (error.response?.status === 401) {
      removeToken();
      window.dispatchEvent(new CustomEvent('auth:logout'));
    }
    return Promise.reject(error);
  }
);

export default api;
