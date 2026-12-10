import axios from 'axios';
import { getGuestToken } from './session';
import { requireStagingUrl } from './stagingUrl';

const baseURL = import.meta.env.VITE_BACKEND_URL || (import.meta.env.DEV ? 'http://localhost:3000' : '');
if (import.meta.env.MODE === 'staging' && import.meta.env.VITE_DEPLOYMENT_ENV !== 'staging') {
  throw new Error('Staging build requires VITE_DEPLOYMENT_ENV=staging');
}
if (!baseURL) throw new Error('VITE_BACKEND_URL is required for production');
if (!import.meta.env.DEV && new URL(baseURL).protocol !== 'https:') throw new Error('VITE_BACKEND_URL must use HTTPS in production');
if (import.meta.env.VITE_DEPLOYMENT_ENV === 'staging') requireStagingUrl('VITE_BACKEND_URL', baseURL);

export const api = axios.create({
  baseURL,
  timeout: 15000,
});

api.interceptors.request.use((config) => {
  const guestToken = getGuestToken();

  if (guestToken) {
    config.headers = config.headers || {};
    config.headers['x-guest-token'] = guestToken;
  }

  return config;
});
