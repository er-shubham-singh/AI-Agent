import { useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';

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
 * The picture is protected by the session, so it is loaded with the token.
 */
export function UserAvatar({ name, avatarUrl, size = 40 }: Props) {
  const { colors } = useTheme();
  const { token } = useAuth();
  const uri = pictureSrc(avatarUrl);
  // The picture that failed to load. It is remembered by its url, so a new
  // picture is shown even when the old one was broken.
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  // The picture is only loaded once the token is known. Without the header the
  // request goes out unauthenticated and comes back 401.
  if (!uri || !token || failedSrc === uri) {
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
      source={{ uri, headers: { Authorization: `Bearer ${token}` } }}
      onError={() => setFailedSrc(uri)}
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
