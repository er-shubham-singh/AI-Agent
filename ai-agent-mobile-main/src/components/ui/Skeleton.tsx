import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { radius, spacing } from '@/theme/tokens';

export function Skeleton({
  height = 16,
  width = '100%',
  style,
}: {
  height?: number;
  width?: number | `${number}%`;
  style?: StyleProp<ViewStyle>;
}) {
  const { colors } = useTheme();
  return (
    <View
      style={[
        { height, width, backgroundColor: colors.muted, borderRadius: radius.sm },
        style,
      ]}
    />
  );
}

export function SkeletonList({ count = 6 }: { count?: number }) {
  const { colors } = useTheme();
  return (
    <View style={styles.list} accessibilityLabel="Loading">
      {Array.from({ length: count }).map((_, index) => (
        <View
          key={index}
          style={[styles.row, { backgroundColor: colors.card, borderColor: colors.border }]}
        >
          <View style={styles.rowMain}>
            <Skeleton height={14} width="55%" />
            <Skeleton height={12} width="35%" />
          </View>
          <Skeleton height={22} width={64} style={{ borderRadius: radius.full }} />
        </View>
      ))}
    </View>
  );
}

export function LoadingView({ label = 'Loading…' }: { label?: string }) {
  const { colors } = useTheme();
  return (
    <View style={styles.center}>
      <Text style={[styles.centerText, { color: colors.mutedForeground }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing.sm },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
  },
  rowMain: { flex: 1, gap: spacing.sm },
  center: { padding: spacing.xl, alignItems: 'center' },
  centerText: { fontSize: 14 },
});
