import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Star } from 'lucide-react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { spacing } from '@/theme/tokens';

export function RatingStars({
  value,
  onChange,
  size = 22,
}: {
  value: number;
  onChange: (value: number) => void;
  size?: number;
}) {
  const { colors } = useTheme();

  return (
    <View style={styles.row} accessibilityRole="radiogroup">
      {[1, 2, 3, 4, 5].map((star) => (
        <Pressable
          key={star}
          onPress={() => onChange(star)}
          hitSlop={6}
          accessibilityRole="radio"
          accessibilityState={{ selected: star <= value }}
          accessibilityLabel={`${star} star${star === 1 ? '' : 's'}`}
        >
          <Star
            size={size}
            color={star <= value ? colors.chart3 : colors.border}
            fill={star <= value ? colors.chart3 : 'transparent'}
          />
        </Pressable>
      ))}
    </View>
  );
}

export function RatingValue({ value }: { value: number }) {
  const { colors } = useTheme();
  return (
    <Text style={[styles.value, { color: colors.mutedForeground }]}>
      {value > 0 ? `${value}/5` : 'Not rated'}
    </Text>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: spacing.xs, alignItems: 'center' },
  value: { fontSize: 12, fontWeight: '500' },
});
