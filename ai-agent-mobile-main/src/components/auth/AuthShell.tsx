import type { ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AnimatedAgentOrb } from '@/components/ui/AnimatedScene';
import { tapSelection } from '@/lib/haptics';
import { useTheme } from '@/theme/ThemeProvider';
import { radius, spacing } from '@/theme/tokens';

/**
 * Full-bleed native mobile auth screen: animated orbital Nexora hero at the
 * top, native pill mode switcher, and frameless form controls directly on the
 * canvas (no boxy web card wrapper).
 */
export function AuthShell({
  title,
  subtitle,
  children,
  footer,
  activeMode,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
  icon?: ReactNode;
  activeMode?: 'login' | 'register';
}) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      {/* Subtle native top ambient glow */}
      <View
        pointerEvents="none"
        style={[
          styles.ambientGlow,
          { backgroundColor: colors.brandSoft },
        ]}
      />

      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + spacing.lg, paddingBottom: insets.bottom + spacing.xl },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Animated.View entering={FadeInDown.duration(380)} style={styles.hero}>
          <AnimatedAgentOrb size={86} />
          <Text style={[styles.brandName, { color: colors.foreground }]}>
            Nexora<Text style={{ color: colors.brand1 }}>.ai</Text>
          </Text>
          <Text style={[styles.title, { color: colors.foreground }]}>{title}</Text>
          {subtitle ? (
            <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>{subtitle}</Text>
          ) : null}
        </Animated.View>

        {activeMode ? (
          <Animated.View
            entering={FadeInUp.delay(60).duration(360)}
            style={[
              styles.switcher,
              { backgroundColor: colors.muted, borderColor: colors.border },
            ]}
          >
            <Pressable
              onPress={() => {
                if (activeMode !== 'login') {
                  tapSelection();
                  router.replace('/login');
                }
              }}
              style={[
                styles.switchItem,
                activeMode === 'login' && {
                  backgroundColor: colors.card,
                  shadowColor: colors.brand1,
                  shadowOpacity: 0.12,
                  shadowRadius: 6,
                  shadowOffset: { width: 0, height: 2 },
                  elevation: 2,
                },
              ]}
            >
              <Text
                style={[
                  styles.switchText,
                  {
                    color: activeMode === 'login' ? colors.brand1 : colors.mutedForeground,
                    fontWeight: activeMode === 'login' ? '700' : '600',
                  },
                ]}
              >
                Sign in
              </Text>
            </Pressable>

            <Pressable
              onPress={() => {
                if (activeMode !== 'register') {
                  tapSelection();
                  router.replace('/register');
                }
              }}
              style={[
                styles.switchItem,
                activeMode === 'register' && {
                  backgroundColor: colors.card,
                  shadowColor: colors.brand1,
                  shadowOpacity: 0.12,
                  shadowRadius: 6,
                  shadowOffset: { width: 0, height: 2 },
                  elevation: 2,
                },
              ]}
            >
              <Text
                style={[
                  styles.switchText,
                  {
                    color: activeMode === 'register' ? colors.brand1 : colors.mutedForeground,
                    fontWeight: activeMode === 'register' ? '700' : '600',
                  },
                ]}
              >
                Sign up
              </Text>
            </Pressable>
          </Animated.View>
        ) : null}

        <Animated.View entering={FadeInUp.delay(110).duration(400)} style={styles.form}>
          {children}
        </Animated.View>

        <Animated.View entering={FadeInUp.delay(160).duration(400)} style={styles.footer}>
          {footer}
        </Animated.View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  ambientGlow: {
    position: 'absolute',
    top: -120,
    alignSelf: 'center',
    width: 340,
    height: 340,
    borderRadius: 170,
    opacity: 0.55,
  },
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    gap: spacing.lg,
  },
  hero: {
    alignItems: 'center',
    gap: 6,
    marginBottom: spacing.xs,
  },
  brandName: {
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: -0.2,
    marginTop: spacing.xs,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    letterSpacing: -0.6,
    textAlign: 'center',
    marginTop: 2,
  },
  subtitle: {
    fontSize: 13.5,
    lineHeight: 19,
    textAlign: 'center',
    maxWidth: 300,
  },
  switcher: {
    flexDirection: 'row',
    borderRadius: radius.full,
    borderWidth: 1,
    padding: 4,
  },
  switchItem: {
    flex: 1,
    height: 38,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  switchText: { fontSize: 13.5 },
  form: { gap: spacing.lg },
  footer: { marginTop: spacing.xs },
});
