import { ScrollView, StyleSheet, Text, Pressable } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { radius, spacing } from '@/theme/tokens';

export type ChipOption = { value: string; label: string };

/**
 * A row of filter pills.
 *
 * The web app uses dropdowns for this, but on a phone a single tap on a pill
 * is faster than opening a sheet and picking a value.
 */
export function FilterChips({
  options,
  value,
  onChange,
  allLabel = 'All',
}: {
  options: ChipOption[];
  value: string;
  onChange: (value: string) => void;
  allLabel?: string;
}) {
  const { colors } = useTheme();

  const items = [{ value: 'all', label: allLabel }, ...options];

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.row}
    >
      {items.map((option) => {
        const active = option.value === value;
        return (
          <Pressable
            key={option.value}
            onPress={() => onChange(option.value)}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            style={[
              styles.chip,
              {
                backgroundColor: active ? colors.primary : colors.card,
                borderColor: active ? colors.primary : colors.border,
              },
            ]}
          >
            <Text
              style={[
                styles.chipText,
                { color: active ? colors.primaryForeground : colors.mutedForeground },
              ]}
            >
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: { gap: spacing.sm, paddingRight: spacing.lg },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: 7,
    borderRadius: radius.full,
    borderWidth: 1,
  },
  chipText: { fontSize: 12, fontWeight: '600' },
});
