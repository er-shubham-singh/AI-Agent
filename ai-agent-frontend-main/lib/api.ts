import axios from 'axios';
import { API_BASE } from './api-base';

/**
 * Every request gives up after this long. Without it a dropped connection
 * leaves a spinner on screen forever, with no error and no way back.
 */
const REQUEST_TIMEOUT_MS = 20_000;

export const api = axios.create({
  // In development and on Vercel this is a relative path: the Next server
  // forwards /api to the backend (see next.config.ts). That keeps the session
  // cookie on the same host as the app, so it is always sent.
  baseURL: API_BASE,
  withCredentials: true,
  timeout: REQUEST_TIMEOUT_MS,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.response.use(
  (res) => res,
  (error) => {
    if (
      error.response?.status === 401 &&
      typeof window !== 'undefined' &&
      !window.location.pathname.startsWith('/login')
    ) {
      // Full reload on purpose: clears cached user data after session expiry.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.assign(`${window.location.origin}/login`);
    }
    return Promise.reject(error);
  },
);
