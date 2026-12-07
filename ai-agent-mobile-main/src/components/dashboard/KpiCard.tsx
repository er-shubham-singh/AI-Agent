import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { useRouter } from 'expo-router';
import type { LucideIcon } from 'lucide-react-native';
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
  icon: LucideIcon;
  tone?: Tone;
  href?: string;
  style?: StyleProp<ViewStyle>;
}) {
  const { colors, isDark } = useTheme();
  const router = useRouter();

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: colors.card, borderColor: colors.border },
        style,
      ]}
      onTouchEnd={href ? () => router.push(href as never) : undefined}
      accessibilityRole={href ? 'button' : undefined}
      accessibilityLabel={`${label}: ${value ?? '—'}`}
    >
      <View style={styles.top}>
        <Text style={[styles.label, { color: colors.mutedForeground }]} numberOfLines={2}>
          {label}
        </Text>
        <View
          style={[
            styles.icon,
            { backgroundColor: toneStyles[tone][isDark ? 'dark' : 'light'] },
          ]}
        >
          <Icon size={16} color={toneInk[tone][isDark ? 'dark' : 'light']} />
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
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    minWidth: 150,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    padding: spacing.lg,
    gap: spacing.xs,
  },
  top: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: spacing.sm },
  label: { flex: 1, fontSize: 13, fontWeight: '500' },
  icon: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  value: { fontSize: 28, fontWeight: '700', letterSpacing: -0.6, marginTop: spacing.sm },
  hint: { fontSize: 11 },
});
