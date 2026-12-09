import type { ComponentType } from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { useRouter } from 'expo-router';
import type { LucideIcon } from 'lucide-react-native';
import { tapSelection } from '@/lib/haptics';
import { useTheme } from '@/theme/ThemeProvider';
import { radius, spacing } from '@/theme/tokens';
import { Skeleton } from '@/components/ui/Skeleton';

type Tone = 'brand' | 'sky' | 'emerald' | 'amber';

const toneStyles: Record<Tone, { light: string; dark: string }> = {
  brand: { light: '#ffe5e8', dark: '#321b1f' },
  sky: { light: '#e0f2fe', dark: '#16283a' },
  emerald: { light: '#dcfce7', dark: '#14321f' },
  amber: { light: '#fef3c7', dark: '#3a2c10' },
};

const toneInk: Record<Tone, { light: string; dark: string }> = {
  brand: { light: '#b33b75', dark: '#ea7ba7' },
  sky: { light: '#0284c7', dark: '#7dd3fc' },
  emerald: { light: '#15803d', dark: '#86efac' },
  amber: { light: '#b45309', dark: '#fcd34d' },
};

type CustomIcon = ComponentType<{ size?: number; color: string }>;

export function KpiCard({
  label,
  value,
  hint,
  loading,
  icon: Icon,
  tone = 'brand',
  href,
  style,
}: {
  label: string;
  value: string | number | null;
  hint?: string;
  loading?: boolean;
  icon: LucideIcon | CustomIcon;
  tone?: Tone;
  href?: string;
  style?: StyleProp<ViewStyle>;
}) {
  const { colors, isDark } = useTheme();
  const router = useRouter();
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const mode = isDark ? 'dark' : 'light';
  const accentColor = toneInk[tone][mode];

  return (
    <Animated.View style={[styles.wrap, animatedStyle, style]}>
      <Pressable
        onPress={
          href
            ? () => {
                tapSelection();
                router.push(href as never);
              }
            : undefined
        }
        onPressIn={() => {
          if (href) scale.value = withSpring(0.97, { damping: 18, stiffness: 320 });
        }}
        onPressOut={() => {
          if (href) scale.value = withSpring(1, { damping: 16, stiffness: 280 });
        }}
        accessibilityRole={href ? 'button' : undefined}
        accessibilityLabel={`${label}: ${value ?? '—'}`}
        style={[
          styles.card,
          {
            backgroundColor: colors.card,
            borderColor: colors.border,
            shadowColor: colors.brand1,
          },
        ]}
      >
        <View style={[styles.hairline, { backgroundColor: accentColor }]} />

        <View style={styles.top}>
          <Text style={[styles.label, { color: colors.mutedForeground }]} numberOfLines={2}>
            {label}
          </Text>
          <View style={[styles.icon, { backgroundColor: toneStyles[tone][mode] }]}>
            <Icon size={16} color={accentColor} />
          </View>
        </View>

        {loading ? (
          <Skeleton height={30} width={72} />
        ) : (
          <Text style={[styles.value, { color: colors.foreground }]}>{value ?? '—'}</Text>
        )}

        {hint && !loading ? (
          <Text style={[styles.hint, { color: colors.mutedForeground }]} numberOfLines={1}>
            {hint}
          </Text>
        ) : null}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, minWidth: 150 },
  card: {
    flex: 1,
    borderRadius: radius['2xl'],
    borderWidth: 1,
    padding: spacing.lg,
    paddingTop: spacing.lg + 2,
    gap: spacing.xs,
    overflow: 'hidden',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 14,
    elevation: 2,
  },
  hairline: { position: 'absolute', top: 0, left: 0, right: 0, height: 2.5, opacity: 0.85 },
  top: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: spacing.sm },
  label: { flex: 1, fontSize: 13, fontWeight: '500' },
  icon: {
    width: 34,
    height: 34,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  value: { fontSize: 28, fontWeight: '700', letterSpacing: -0.6, marginTop: spacing.sm },
  hint: { fontSize: 11 },
});
