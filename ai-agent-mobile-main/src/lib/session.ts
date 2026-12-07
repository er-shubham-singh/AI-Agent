import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const TOKEN_KEY = 'ai-agent.session-token';

/**
 * SecureStore only works on a device. On web there is no keychain, so the
 * token goes into localStorage instead. The web build is a convenience for
 * previewing the screens, not the shipping target.
 */
const canUseSecureStore = Platform.OS !== 'web';

export async function readToken(): Promise<string | null> {
  try {
    if (canUseSecureStore) {
      return await SecureStore.getItemAsync(TOKEN_KEY);
    }
    return await AsyncStorage.getItem(TOKEN_KEY);
  } catch {
    // A corrupt keychain entry should not stop the app from starting.
    return null;
  }
}

export async function writeToken(token: string): Promise<void> {
  if (canUseSecureStore) {
    await SecureStore.setItemAsync(TOKEN_KEY, token, {
      keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
    });
    return;
  }
  await AsyncStorage.setItem(TOKEN_KEY, token);
}

export async function clearToken(): Promise<void> {
  try {
    if (canUseSecureStore) {
      await SecureStore.deleteItemAsync(TOKEN_KEY);
      return;
    }
    await AsyncStorage.removeItem(TOKEN_KEY);
  } catch {
    // Nothing to clear.
  }
}
