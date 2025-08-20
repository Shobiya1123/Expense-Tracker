import axios from 'axios';
import { API_BASE, authHeader } from './auth.js';

export const api = axios.create({
  baseURL: `${API_BASE}/api`,
});

api.interceptors.request.use(config => {
  config.headers = { ...(config.headers || {}), ...authHeader() };
  return config;
});
