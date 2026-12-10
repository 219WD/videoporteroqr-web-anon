import axios from 'axios';
import { getGuestToken } from './session';
import { resolveDeploymentUrl } from './deploymentUrl';

const configuredBackendUrl = import.meta.env.VITE_BACKEND_URL || (import.meta.env.DEV ? 'http://localhost:3000' : '');
const baseURL = resolveDeploymentUrl('VITE_BACKEND_URL', configuredBackendUrl, {
  mode: import.meta.env.MODE,
  isDev: import.meta.env.DEV,
  deploymentEnv: import.meta.env.VITE_DEPLOYMENT_ENV,
});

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
