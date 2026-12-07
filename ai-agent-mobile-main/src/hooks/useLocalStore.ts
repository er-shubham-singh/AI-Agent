import { useCallback, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * A small value stored on the device.
 *
 * The web app uses localStorage for this. On a phone the equivalent is
 * AsyncStorage, which is asynchronous, so the value starts as the fallback
 * and fills in once it has been read.
 */
export function useLocalStore<T>(key: string, fallback: T) {
  const [value, setValue] = useState<T>(fallback);

  useEffect(() => {
    let cancelled = false;
    AsyncStorage.getItem(key)
      .then((stored) => {
        if (cancelled || stored === null) return;
        try {
          setValue(JSON.parse(stored) as T);
        } catch {
          // A corrupt entry is not worth crashing over. Keep the fallback.
        }
      })
      .catch(() => {
        // Storage can fail on a locked device. The app still works without it.
      });
    return () => {
      cancelled = true;
    };
  }, [key]);

  const update = useCallback(
    (next: T) => {
      setValue(next);
      void AsyncStorage.setItem(key, JSON.stringify(next)).catch(() => {
        // Losing the write is not worth interrupting the user for.
      });
    },
    [key],
  );

  return [value, update] as const;
}
