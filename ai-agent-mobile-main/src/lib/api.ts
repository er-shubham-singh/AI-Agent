import { create } from 'axios';
import { API_URL, REQUEST_TIMEOUT_MS } from './config';
import { clearToken, readToken } from './session';

/**
 * The backend accepts the session either as an httpOnly cookie (the web app)
 * or as an `Authorization: Bearer` header. A native app has no cookie jar, so
 * it always uses the header.
 *
 * `x-auth-mode: bearer` tells the backend to put the token in the response
 * body of login and register, so the app can pick it up.
 */
export const api = create({
  baseURL: API_URL,
  timeout: REQUEST_TIMEOUT_MS,
  headers: { 'Content-Type': 'application/json' },
});

type UnauthorizedHandler = () => void;
let onUnauthorized: UnauthorizedHandler | null = null;

/** Registered by the auth provider, so a dead session can send the user back to the login screen. */
export function setUnauthorizedHandler(handler: UnauthorizedHandler | null) {
  onUnauthorized = handler;
}

api.interceptors.request.use(async (config) => {
  const token = await readToken();
  if (token) {
    config.headers.set('Authorization', `Bearer ${token}`);
  }
  config.headers.set('x-auth-mode', 'bearer');
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (error) => {
    // A 401 on the sign-in or the sign-up form means the details were wrong,
    // not that the session died. Treating it as a dead session would clear
    // the form the person just filled in.
    const url = error.config?.url ?? '';
    const isSignIn =
      url.includes('/auth/login') ||
      url.includes('/auth/register') ||
      url.includes('/auth/firebase');
    if (error.response?.status === 401 && !isSignIn) {
      // The token expired or was revoked. Drop it so the app stops trying to
      // use it, and tell the app to show the login screen.
      void clearToken();
      onUnauthorized?.();
    }
    return Promise.reject(error);
  },
);

/** Reads the token out of a login or register response. */
export function tokenFromResponse(data: unknown): string | null {
  if (data && typeof data === 'object' && 'token' in data) {
    const token = (data as { token?: unknown }).token;
    if (typeof token === 'string' && token) return token;
  }
  return null;
}
