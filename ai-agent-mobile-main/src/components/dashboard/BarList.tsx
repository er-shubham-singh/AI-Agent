import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { radius, spacing } from '@/theme/tokens';

export type BarDatum = {
  label: string;
  value: number;
  color: string;
};

/**
 * Horizontal bars.
 *
 * The web app draws a pie chart for this, but a pie is hard to read on a
 * phone: the labels do not fit and the slices are too thin. Bars show the
 * same numbers and stay legible at any width.
 */
export function BarList({
  data,
  total,
  emptyLabel = 'No data yet',
}: {
  data: BarDatum[];
  total?: number;
  emptyLabel?: string;
}) {
  const { colors } = useTheme();
  const max = Math.max(1, ...data.map((d) => d.value));
  const sum = total ?? data.reduce((acc, d) => acc + d.value, 0);

  if (sum === 0) {
    return (
      <Text style={[styles.empty, { color: colors.mutedForeground }]}>{emptyLabel}</Text>
    );
  }

  return (
    <View style={styles.list}>
      {data.map((datum) => {
        const width = `${Math.round((datum.value / max) * 100)}%`;
        return (
          <View key={datum.label} style={styles.row}>
            <Text style={[styles.label, { color: colors.foreground }]} numberOfLines={1}>
              {datum.label}
            </Text>
            <View style={styles.track}>
              <View style={[styles.fill, { width, backgroundColor: datum.color }]} />
            </View>
            <Text style={[styles.value, { color: colors.mutedForeground }]}>{datum.value}</Text>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  label: { width: 82, fontSize: 12, fontWeight: '500' },
  track: {
    flex: 1,
    height: 10,
    borderRadius: radius.full,
    backgroundColor: '#00000012',
    overflow: 'hidden',
  },
  fill: { height: '100%', borderRadius: radius.full },
  value: { width: 28, textAlign: 'right', fontSize: 12, fontVariant: ['tabular-nums'] },
  empty: { fontSize: 13, textAlign: 'center', paddingVertical: spacing.lg },
});
