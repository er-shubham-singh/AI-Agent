import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { radius, spacing } from '@/theme/tokens';

/**
 * Server-side pagination for a list.
 *
 * The web app puts page controls under the table. A phone works better with
 * a single "load more" button, because the list is scrolled rather than
 * paginated page by page.
 */
export function LoadMore({
  page,
  pages,
  total,
  onLoadMore,
  loading,
}: {
  page: number;
  pages: number;
  total: number;
  onLoadMore: () => void;
  loading?: boolean;
}) {
  const { colors } = useTheme();

  if (total === 0) return null;

  if (pages <= 1) {
    return (
      <Text style={[styles.summary, { color: colors.mutedForeground }]}>
        {total} result{total === 1 ? '' : 's'}
      </Text>
    );
  }

  const hasMore = page < pages;

  return (
    <View style={styles.row}>
      <Text style={[styles.summary, { color: colors.mutedForeground }]}>
        Page {page} of {pages} · {total} results
      </Text>
      {hasMore ? (
        <Pressable
          onPress={onLoadMore}
          disabled={loading}
          style={[styles.button, { borderColor: colors.border, backgroundColor: colors.card }]}
          accessibilityRole="button"
        >
          {loading ? (
            <ActivityIndicator size="small" color={colors.primary} />
          ) : (
            <Text style={[styles.buttonText, { color: colors.foreground }]}>Load more</Text>
          )}
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md },
  button: {
    height: 36,
    borderRadius: radius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
  },
  buttonText: { fontSize: 13, fontWeight: '600' },
  summary: { fontSize: 12 },
});
