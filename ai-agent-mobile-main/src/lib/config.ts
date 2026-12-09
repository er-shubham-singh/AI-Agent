import { Platform } from 'react-native';

/**
 * Where the mobile app talks to the API.
 *
 * The web app reaches the backend through a Next.js rewrite, so it only ever
 * sees a relative "/api". A native app has no such proxy and needs the real
 * address of the server:
 *
 *   - Android emulator  -> http://10.0.2.2:5000/api  (the host machine)
 *   - iOS simulator     -> http://localhost:5000/api
 *   - physical device   -> the LAN address of the computer, e.g. http://192.168.1.20:5000/api
 *
 * EXPO_PUBLIC_API_URL overrides the default. It is inlined into the bundle at
 * build time, so it is a public value and must never hold a secret.
 */
const DEFAULT_API_URL = Platform.select({
  android: 'http://10.0.2.2:5000/api',
  default: 'http://localhost:5000/api',
});

export const API_URL = (process.env.EXPO_PUBLIC_API_URL || DEFAULT_API_URL || '').replace(/\/+$/, '');
/** Optional frontend URL hosting `/mobile-google` for Google OAuth sign-in. */
export const WEB_URL = (process.env.EXPO_PUBLIC_WEB_URL || '').trim().replace(/\/+$/, '');
console.log('API_URL =', API_URL);
/** Long enough for a 10 MB upload on a slow mobile connection. */
export const UPLOAD_TIMEOUT_MS = 120_000;
export const REQUEST_TIMEOUT_MS = 20_000;

/**
 * The deep link scheme of the app. It matches the MOBILE_ORIGIN of the
 * backend, so a password reset link in an email opens the app.
 */
export const APP_SCHEME = 'bookmywarehouse';
