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
