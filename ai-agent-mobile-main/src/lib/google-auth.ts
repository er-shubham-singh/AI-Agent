import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';

import { API_URL, WEB_URL } from './config';

WebBrowser.maybeCompleteAuthSession();

/**
 * Opens the Google Sign-In browser auth session via Expo WebBrowser and resolves
 * with a Firebase ID token once Google authentication completes.
 * Returns null if the user cancels or dismisses the sheet.
 */
export async function getGoogleFirebaseIdToken(): Promise<string | null> {
  const redirectUri = Linking.createURL('auth/google');
  const baseAuthUrl = WEB_URL ? `${WEB_URL}/mobile-google` : `${API_URL}/auth/mobile-google`;
  const authUrl = `${baseAuthUrl}?redirect=${encodeURIComponent(redirectUri)}`;

  // Verify the OAuth bridge exists before opening Chrome Custom Tabs so a missing
  // deployment does not dump raw JSON inside the browser sheet.
  try {
    const probe = await fetch(authUrl, { method: 'GET', redirect: 'manual' });
    if (probe.status === 404) {
      throw new Error(
        'Google login endpoint is not deployed on the backend yet. Push/deploy ai-agent-backend-main to Render or set EXPO_PUBLIC_WEB_URL.',
      );
    }
  } catch (err) {
    if (err instanceof Error && err.message.includes('Google login endpoint')) {
      throw err;
    }
    // Ignore transient network/redirect errors during probe and let WebBrowser try directly.
  }

  const result = await WebBrowser.openAuthSessionAsync(authUrl, redirectUri);
  if (result.type !== 'success' || !result.url) {
    return null;
  }

  const parsed = Linking.parse(result.url);
  const rawError = parsed.queryParams?.error;
  if (typeof rawError === 'string' && rawError.trim()) {
    throw new Error(rawError.trim());
  }

  const rawToken = parsed.queryParams?.idToken;
  const idToken = Array.isArray(rawToken) ? rawToken[0] : rawToken;
  if (!idToken || typeof idToken !== 'string') {
    throw new Error('Google sign-in did not return an identity token.');
  }

  return idToken;
}
