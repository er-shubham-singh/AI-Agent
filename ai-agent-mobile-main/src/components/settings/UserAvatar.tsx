import { useEffect, useState } from 'react';
import { Image, Platform, StyleSheet, Text, View } from 'react-native';

import { api } from '@/lib/api';
import { initialsOf, pictureSrc } from '@/lib/avatar';
import { useAuth } from '@/providers/AuthProvider';
import { useTheme } from '@/theme/ThemeProvider';
import { radius } from '@/theme/tokens';

type Props = {
  name: string;
  avatarUrl?: string | null;
  size?: number;
};

/**
 * The picture of a user, or their initials when they have not uploaded one.
 * Uses authenticated headers on native and authenticated blob fetch on web.
 */
export function UserAvatar({ name, avatarUrl, size = 40 }: Props) {
  const { colors } = useTheme();
  const { token } = useAuth();
  const uri = pictureSrc(avatarUrl);
  const isExternal =
    /^https?:\/\//i.test(avatarUrl ?? '') ||
    (uri?.startsWith('file:') ?? false) ||
    (uri?.startsWith('blob:') ?? false) ||
    (uri?.startsWith('data:') ?? false);

  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const [webBlobUrl, setWebBlobUrl] = useState<string | null>(null);

  useEffect(() => {
    setFailedSrc(null);
  }, [uri]);

  useEffect(() => {
    if (Platform.OS !== 'web' || !avatarUrl || isExternal || !token) {
      setWebBlobUrl(null);
      return;
    }

    let cancelled = false;
    let objectUrl: string | null = null;

    api
      .get<Blob>(avatarUrl, { responseType: 'blob' })
      .then((res) => {
        if (cancelled) return;
        objectUrl = URL.createObjectURL(res.data);
        setWebBlobUrl(objectUrl);
      })
      .catch(() => {
        if (!cancelled) setWebBlobUrl(null);
      });

    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [avatarUrl, isExternal, token]);

  const resolvedUri =
    Platform.OS === 'web' && !isExternal ? webBlobUrl : uri;

  if (!resolvedUri || (!isExternal && !token) || failedSrc === resolvedUri) {
    return (
      <View
        style={[
          styles.fallback,
          {
            width: size,
            height: size,
            borderRadius: radius.full,
            backgroundColor: colors.brandSoft,
          },
        ]}
      >
        <Text style={[styles.initials, { color: colors.brand1, fontSize: size / 3 }]}>
          {initialsOf(name)}
        </Text>
      </View>
    );
  }

  return (
    <Image
      key={resolvedUri}
      source={
        isExternal || Platform.OS === 'web' || !token
          ? { uri: resolvedUri }
          : { uri: resolvedUri, headers: { Authorization: `Bearer ${token}` }, cache: 'reload' }
      }
      onError={() => setFailedSrc(resolvedUri)}
      style={[
        { width: size, height: size, borderRadius: radius.full, backgroundColor: colors.muted },
      ]}
    />
  );
}

const styles = StyleSheet.create({
  fallback: { alignItems: 'center', justifyContent: 'center' },
  initials: { fontWeight: '700' },
});
