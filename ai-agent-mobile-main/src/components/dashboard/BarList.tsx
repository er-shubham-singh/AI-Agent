import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import { useTheme } from '@/theme/ThemeProvider';
import { radius, spacing } from '@/theme/tokens';

export type BarDatum = {
  label: string;
  value: number;
  color: string;
};

function AnimatedBarRow({
  datum,
  percent,
  index,
}: {
  datum: BarDatum;
  percent: number;
  index: number;
}) {
  const { colors } = useTheme();
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withDelay(
      index * 60,
      withTiming(percent, { duration: 650, easing: Easing.out(Easing.cubic) }),
    );
  }, [percent, index, progress]);

  const fillStyle = useAnimatedStyle(() => ({
    width: `${progress.value}%`,
  }));

  return (
    <View style={styles.row}>
      <Text style={[styles.label, { color: colors.foreground }]} numberOfLines={1}>
        {datum.label}
      </Text>
      <View style={[styles.track, { backgroundColor: colors.muted }]}>
        <Animated.View style={[styles.fill, { backgroundColor: datum.color }, fillStyle]} />
      </View>
      <Text style={[styles.value, { color: colors.mutedForeground }]}>{datum.value}</Text>
    </View>
  );
}

/**
 * Horizontal bars with smooth native UI-thread fill animation.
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
    return <Text style={[styles.empty, { color: colors.mutedForeground }]}>{emptyLabel}</Text>;
  }

  return (
    <View style={styles.list}>
      {data.map((datum, index) => (
        <AnimatedBarRow
          key={datum.label}
          datum={datum}
          percent={Math.round((datum.value / max) * 100)}
          index={index}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing.sm + 2 },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  label: { width: 82, fontSize: 12.5, fontWeight: '500' },
  track: {
    flex: 1,
    height: 10,
    borderRadius: radius.full,
    overflow: 'hidden',
  },
  fill: { height: '100%', borderRadius: radius.full },
  value: { width: 28, textAlign: 'right', fontSize: 12, fontWeight: '600', fontVariant: ['tabular-nums'] },
  empty: { fontSize: 13, textAlign: 'center', paddingVertical: spacing.lg },
});
