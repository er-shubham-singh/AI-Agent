import { StyleSheet, Text, View } from 'react-native';
import Svg, { G, Line, Rect, Text as SvgText } from 'react-native-svg';
import { useTheme } from '@/theme/ThemeProvider';
import { spacing } from '@/theme/tokens';

export type DayDatum = {
  day: string;
  completed: number;
  failed: number;
  active: number;
};

const CHART_HEIGHT = 150;
const LABEL_HEIGHT = 18;

/**
 * Runs per day, grouped by outcome.
 *
 * The web app draws this with recharts. React Native has no recharts, so the
 * bars are drawn straight with react-native-svg.
 */
export function RunsPerDayChart({ data }: { data: DayDatum[] }) {
  const { colors } = useTheme();

  const series = [
    { key: 'completed' as const, color: colors.chart4, label: 'Completed' },
    { key: 'failed' as const, color: colors.destructive, label: 'Failed' },
    { key: 'active' as const, color: colors.chart1, label: 'In progress' },
  ];

  const max = Math.max(1, ...data.map((d) => d.completed + d.failed + d.active));
  const groupWidth = 100 / data.length;
  const barWidth = (groupWidth * 62) / 3;
  const plotHeight = CHART_HEIGHT - LABEL_HEIGHT;

  return (
    <View style={styles.container}>
      <Svg width="100%" height={CHART_HEIGHT} viewBox={`0 0 100 ${CHART_HEIGHT}`}>
        {/* The zero line, so the bars have something to stand on. */}
        <Line
          x1={0}
          y1={plotHeight}
          x2={100}
          y2={plotHeight}
          stroke={colors.border}
          strokeWidth={0.4}
        />

        {data.map((entry, index) => {
          const groupX = index * groupWidth;
          return (
            <G key={entry.day}>
              {series.map((s, seriesIndex) => {
                const value = entry[s.key];
                const barHeight = (value / max) * (plotHeight - 6);
                return (
                  <Rect
                    key={s.key}
                    x={groupX + groupWidth * 0.19 + seriesIndex * barWidth}
                    y={plotHeight - barHeight}
                    width={Math.max(0.8, barWidth - 0.8)}
                    height={barHeight}
                    rx={0.8}
                    fill={s.color}
                    opacity={value > 0 ? 1 : 0.25}
                  />
                );
              })}
              <SvgText
                x={groupX + groupWidth / 2}
                y={CHART_HEIGHT - 4}
                fill={colors.mutedForeground}
                fontSize={3.4}
                textAnchor="middle"
              >
                {entry.day}
              </SvgText>
            </G>
          );
        })}
      </Svg>

      <View style={styles.legend}>
        {series.map((s) => (
          <View key={s.key} style={styles.legendItem}>
            <View style={[styles.swatch, { backgroundColor: s.color }]} />
            <Text style={[styles.legendText, { color: colors.mutedForeground }]}>{s.label}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.sm },
  legend: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  swatch: { width: 8, height: 8, borderRadius: 2 },
  legendText: { fontSize: 11 },
});
