import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import { useRouter } from 'expo-router';

import { useToast } from '@/components/ui/Toast';
import { getErrorMessage } from '@/lib/errors';
import { getGoogleFirebaseIdToken } from '@/lib/google-auth';
import { tapImpact } from '@/lib/haptics';
import { useAuth } from '@/providers/AuthProvider';
import { useTheme } from '@/theme/ThemeProvider';
import { radius, spacing } from '@/theme/tokens';

function GoogleGlyph({ size = 18 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.44a5.51 5.51 0 0 1-2.39 3.62v3.01h3.87c2.26-2.08 3.57-5.15 3.57-8.87Z"
      />
      <Path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.07 7.93-2.91l-3.87-3.01c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.71-4.96H1.29v3.1A12 12 0 0 0 12 24Z"
      />
      <Path
        fill="#FBBC05"
        d="M5.29 14.27A7.2 7.2 0 0 1 4.91 12c0-.79.14-1.56.38-2.27v-3.1H1.29A12 12 0 0 0 0 12c0 1.94.46 3.77 1.29 5.37l4-3.1Z"
      />
      <Path
        fill="#EA4335"
        d="M12 4.77c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.29 6.63l4 3.1C6.23 6.88 8.88 4.77 12 4.77Z"
      />
    </Svg>
  );
}

/**
 * Full-width "Continue with Google" button + divider matching the web auth flow.
 */
export function GoogleSignInButton({
  dividerLabel = 'or continue with email',
  disabled = false,
}: {
  dividerLabel?: string;
  disabled?: boolean;
}) {
  const router = useRouter();
  const toast = useToast();
  const { colors } = useTheme();
  const { signInWithFirebaseToken } = useAuth();
  const [loading, setLoading] = useState(false);

  const scale = useSharedValue(1);
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const isDisabled = disabled || loading;

  async function handleGooglePress() {
    if (isDisabled) return;
    tapImpact('light');
    setLoading(true);
    try {
      const idToken = await getGoogleFirebaseIdToken();
      if (!idToken) return;
      const user = await signInWithFirebaseToken(idToken);
      const firstName = user.name?.split(' ')[0] || 'back';
      toast.success(`Welcome, ${firstName}`);
      router.replace('/dashboard');
    } catch (error) {
      toast.error(getErrorMessage(error, 'Google sign-in failed. Please try again.'));
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={styles.wrapper}>
      <Animated.View style={animatedStyle}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Continue with Google"
          accessibilityState={{ disabled: isDisabled, busy: loading }}
          disabled={isDisabled}
          onPressIn={() => {
            if (!isDisabled) scale.value = withSpring(0.97, { damping: 18, stiffness: 360 });
          }}
          onPressOut={() => {
            scale.value = withSpring(1, { damping: 16, stiffness: 320 });
          }}
          onPress={() => void handleGooglePress()}
          style={[
            styles.button,
            {
              backgroundColor: colors.background,
              borderColor: colors.border,
              opacity: isDisabled ? 0.6 : 1,
            },
          ]}
        >
          {loading ? (
            <ActivityIndicator size="small" color={colors.foreground} />
          ) : (
            <GoogleGlyph size={18} />
          )}
          <Text style={[styles.label, { color: colors.foreground }]}>
            {loading ? 'Connecting to Google…' : 'Continue with Google'}
          </Text>
        </Pressable>
      </Animated.View>

      <View style={styles.dividerRow}>
        <View style={[styles.dividerLine, { backgroundColor: colors.border }]} />
        <Text style={[styles.dividerText, { color: colors.mutedForeground }]}>{dividerLabel}</Text>
        <View style={[styles.dividerLine, { backgroundColor: colors.border }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { gap: spacing.md },
  button: {
    height: 48,
    borderRadius: radius.full,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm + 2,
    paddingHorizontal: spacing.lg,
  },
  label: {
    fontSize: 15,
    fontWeight: '600',
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm + 2,
  },
  dividerLine: {
    flex: 1,
    height: StyleSheet.hairlineWidth,
  },
  dividerText: {
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.7,
  },
});
