import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { ArrowLeft } from 'lucide-react-native';
import { LogoMark } from '@/components/brand/Logo';
import { NotificationsBell } from '@/components/layout/NotificationsBell';
import { UserAvatar } from '@/components/settings/UserAvatar';
import { tapSelection } from '@/lib/haptics';
import { useAuth } from '@/providers/AuthProvider';
import { useTheme } from '@/theme/ThemeProvider';
import { radius, spacing } from '@/theme/tokens';

/**
 * Elevated curved mobile app header shared by tab list screens and detail screens.
 */
export function ScreenHeader({
  title,
  subtitle,
  icon,
  actions,
  children,
  back = false,
}: {
  title: string;
  subtitle?: string;
  icon?: ReactNode;
  actions?: ReactNode;
  children?: ReactNode;
  back?: boolean;
}) {
  const { colors } = useTheme();
  const { user } = useAuth();
  const insets = useSafeAreaInsets();
  const router = useRouter();

  return (
    <View
      style={[
        styles.container,
        {
          paddingTop: insets.top + spacing.sm,
          backgroundColor: colors.card,
          borderBottomColor: colors.border,
          shadowColor: colors.brand1,
        },
      ]}
    >
      <View style={styles.top}>
        {back ? (
          <Pressable
            onPress={() => {
              tapSelection();
              if (router.canGoBack()) router.back();
              else router.replace('/dashboard');
            }}
            hitSlop={12}
            accessibilityRole="button"
            accessibilityLabel="Go back"
            style={({ pressed }) => [
              styles.backButton,
              {
                backgroundColor: colors.background,
                borderColor: colors.border,
                transform: [{ scale: pressed ? 0.93 : 1 }],
              },
            ]}
          >
            <ArrowLeft size={18} color={colors.foreground} />
          </Pressable>
        ) : icon ? (
          <View
            style={[
              styles.iconBadge,
              { backgroundColor: colors.brandSoft, borderColor: `${colors.brand1}2e` },
            ]}
          >
            {icon}
          </View>
        ) : (
          <LogoMark size={34} />
        )}

        <View style={styles.text}>
          <Text style={[styles.title, { color: colors.foreground }]} numberOfLines={1}>
            {title}
          </Text>
          {subtitle ? (
            <Text style={[styles.subtitle, { color: colors.mutedForeground }]} numberOfLines={1}>
              {subtitle}
            </Text>
          ) : null}
        </View>

        <View style={styles.actions}>
          {actions}
          {!back ? <NotificationsBell /> : null}
          {!back ? (
            <Pressable
              onPress={() => {
                tapSelection();
                router.push('/profile');
              }}
              style={[styles.avatarBtn, { borderColor: `${colors.brand1}38` }]}
              accessibilityRole="button"
              accessibilityLabel="Open your profile"
            >
              <UserAvatar name={user?.name ?? 'User'} avatarUrl={user?.avatarUrl} size={34} />
            </Pressable>
          ) : null}
        </View>
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md + 2,
    borderBottomWidth: 1,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    gap: spacing.md,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.07,
    shadowRadius: 16,
    elevation: 4,
  },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md },
  backButton: {
    width: 38,
    height: 38,
    borderRadius: radius.full,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBadge: {
    width: 38,
    height: 38,
    borderRadius: 13,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: { flex: 1, gap: 1 },
  title: { fontSize: 22, fontWeight: '800', letterSpacing: -0.5 },
  subtitle: { fontSize: 12, fontWeight: '500' },
  actions: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  avatarBtn: {
    borderRadius: radius.full,
    borderWidth: 1.5,
    padding: 1,
  },
});
