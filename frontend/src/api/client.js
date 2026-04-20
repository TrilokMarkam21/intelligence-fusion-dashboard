import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api';
const API_KEY = import.meta.env.VITE_API_KEY || '';

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: API_KEY ? { 'x-api-key': API_KEY } : {}
});

export const resolveAssetUrl = (url) => {
  if (!url) {
    return '';
  }

  if (/^https?:\/\//i.test(url)) {
    return url;
  }

  const apiRoot = API_BASE_URL.replace(/\/api\/?$/, '');
  return `${apiRoot}${url.startsWith('/') ? url : `/${url}`}`;
};

