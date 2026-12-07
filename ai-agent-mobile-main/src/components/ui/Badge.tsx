import type { ReactNode } from 'react';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { radius, spacing } from '@/theme/tokens';

type Tone = 'neutral' | 'primary' | 'success' | 'warning' | 'danger' | 'info';

export function Badge({
  children,
  tone = 'neutral',
  style,
}: {
  children: ReactNode;
  tone?: Tone;
  style?: StyleProp<ViewStyle>;
}) {
  const { colors } = useTheme();

  const palette: Record<Tone, { background: string; text: string }> = {
    neutral: { background: colors.muted, text: colors.mutedForeground },
    primary: { background: colors.accent, text: colors.accentForeground },
    success: { background: `${colors.chart4}22`, text: colors.chart4 },
    warning: { background: `${colors.chart3}26`, text: colors.chart3 },
    danger: { background: `${colors.destructive}1f`, text: colors.destructive },
    info: { background: `${colors.chart5}22`, text: colors.chart5 },
  };

  const tone_ = palette[tone];

  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: tone_.background },
        style,
      ]}
    >
      <Text style={[styles.text, { color: tone_.text }]}>{children}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radius.full,
    alignSelf: 'flex-start',
  },
  text: { fontSize: 11, fontWeight: '600', letterSpacing: 0.2 },
});
