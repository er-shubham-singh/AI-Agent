import { useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Activity } from 'lucide-react-native';

import { ScreenHeader } from '@/components/layout/ScreenHeader';
import { AnimatedActivityIcon } from '@/components/ui/AnimatedIcons';
import { FilterChips } from '@/components/shared/FilterChips';
import { LoadMore } from '@/components/shared/LoadMore';
import { SearchField } from '@/components/shared/SearchField';
import { StatusBadge } from '@/components/ui/Badges';
import { EmptyState, ErrorState } from '@/components/ui/States';
import { SkeletonList } from '@/components/ui/Skeleton';
import { useRunsPage } from '@/hooks/useRun';
import { usePagedRows } from '@/hooks/usePagedRows';
import { formatRelative } from '@/lib/format';
import { useTheme } from '@/theme/ThemeProvider';
import { radius, spacing } from '@/theme/tokens';
import type { Run, RunStatus } from '@/types/run';

const PAGE_SIZE = 20;

export default function RunsScreen() {
  const router = useRouter();
  const { colors } = useTheme();

  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<RunStatus | 'all'>('all');
  const [page, setPage] = useState(1);

  const query = useMemo(
    () => ({
      status: status === 'all' ? undefined : status,
      search: search.trim() || undefined,
      page,
      limit: PAGE_SIZE,
    }),
    [status, search, page],
  );

  const { data, isLoading, isError, isFetching, isPlaceholderData, refetch } = useRunsPage(query);
  const filterKey = `${status}|${search.trim()}`;
  const rows = usePagedRows<Run>(data, isPlaceholderData, filterKey);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScreenHeader
        title="Agent runs"
        subtitle="Every workflow execution and its steps"
        icon={<AnimatedActivityIcon size={19} color={colors.brand1} />}
      />

      <View style={styles.searchRow}>
        <SearchField value={search} onChangeText={setSearch} placeholder="Search runs…" />
      </View>

      <View style={styles.filters}>
        <FilterChips
          options={[
            { value: 'running', label: 'Running' },
            { value: 'waiting_approval', label: 'Waiting approval' },
            { value: 'completed', label: 'Completed' },
            { value: 'failed', label: 'Failed' },
          ]}
          value={status}
          onChange={(value) => {
            setStatus(value as RunStatus | 'all');
            setPage(1);
          }}
          allLabel="All runs"
        />
      </View>

      <FlatList
        data={rows}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        onRefresh={() => void refetch()}
        refreshing={isFetching && !isLoading}
        renderItem={({ item }) => (
          <RunRow run={item} onPress={() => router.push(`/run/${item.id}`)} />
        )}
        ListEmptyComponent={
          isLoading ? (
            <SkeletonList count={5} />
          ) : isError ? (
            <ErrorState message="Could not load runs." onRetry={() => void refetch()} />
          ) : (
            <EmptyState
              icon={<Activity size={22} color={colors.mutedForeground} />}
              title="No runs yet"
              description="Start a workflow and its execution history will appear here."
            />
          )
        }
        ListFooterComponent={
          data ? (
            <View style={styles.footer}>
              <LoadMore
                page={page}
                pages={data.pages}
                total={data.total}
                loading={isFetching}
                onLoadMore={() => setPage((p) => p + 1)}
              />
            </View>
          ) : undefined
        }
      />
    </View>
  );
}

function RunRow({ run, onPress }: { run: Run; onPress: () => void }) {
  const { colors } = useTheme();
  const done = run.steps.filter((step) => step.status === 'completed').length;
  const percent = run.steps.length ? Math.round((done / run.steps.length) * 100) : 0;

  return (
    <Pressable
      onPress={onPress}
      style={[styles.row, { backgroundColor: colors.card, borderColor: colors.border }]}
      accessibilityRole="button"
      accessibilityLabel={`Run ${run.id}: ${run.workflowName}`}
    >
      <View style={styles.rowTop}>
        <Text style={[styles.rowId, { color: colors.primary }]}>{run.id}</Text>
        <StatusBadge status={run.status} />
      </View>
      <Text style={[styles.rowName, { color: colors.foreground }]} numberOfLines={1}>
        {run.workflowName}
      </Text>
      <Text style={[styles.rowMeta, { color: colors.mutedForeground }]} numberOfLines={1}>
        {run.ticketId ? `${run.ticketId} · ` : ''}
        {done}/{run.steps.length} steps · {formatRelative(run.startedAt)}
      </Text>
      <View style={[styles.progressTrack, { backgroundColor: colors.muted }]}>
        <View
          style={[
            styles.progressFill,
            {
              width: `${percent}%`,
              backgroundColor: run.status === 'failed' ? colors.destructive : colors.primary,
            },
          ]}
        />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  searchRow: { paddingHorizontal: spacing.lg, paddingTop: spacing.md },
  filters: { paddingHorizontal: spacing.lg, paddingTop: spacing.sm },
  list: { padding: spacing.lg, gap: spacing.sm, paddingBottom: spacing['3xl'] },
  row: {
    borderRadius: radius['2xl'],
    borderWidth: 1,
    padding: spacing.lg,
    gap: 6,
  },
  rowTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  rowId: { fontSize: 12, fontWeight: '700' },
  rowName: { fontSize: 15, fontWeight: '600' },
  rowMeta: { fontSize: 11 },
  progressTrack: { height: 5, borderRadius: radius.full, overflow: 'hidden', marginTop: 4 },
  progressFill: { height: '100%', borderRadius: radius.full },
  footer: { paddingVertical: spacing.lg },
});
